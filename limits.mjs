// Request limits, held in memory. Every method takes the time in milliseconds.
import { isIP } from 'node:net';

const MINUTE = 60_000;
const HOUR = 3_600_000;

// Seconds to wait before one more fits, or 0 when it fits now.
function wait(times, max, span, now) {
  const recent = times.filter((t) => t > now - span);
  if (recent.length < max) return 0;
  return Math.ceil((recent[recent.length - max] + span - now) / 1000);
}

export function visitorKey(header, socketAddress = '') {
  let ip = isIP(header ?? '') ? header : socketAddress;
  ip = ip.split('%')[0];
  if (isIP(ip) !== 6) return ip;
  const short = new URL(`http://[${ip}]`).hostname.slice(1, -1);
  const [head, tail] = short.split('::').map((s) => (s ? s.split(':') : []));
  const groups = tail
    ? [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail]
    : head;
  // An IPv4 visitor on an IPv6 socket. Its /64 would hold every such visitor.
  if (groups.slice(0, 6).join(':') === '0:0:0:0:0:ffff') {
    const [a, b] = groups.slice(6).map((g) => parseInt(g, 16));
    return [a >> 8, a & 255, b >> 8, b & 255].join('.');
  }
  return groups.slice(0, 4).join(':') + '::/64';
}

// One home or phone gets a /64, but one customer can hold a whole /48 of them.
const networkOf = (key) =>
  key.endsWith('::/64') ? key.split(':').slice(0, 3).join(':') : undefined;

export function createLimits({ maxVisitors = 10_000 } = {}) {
  const visitors = new Map();
  const networks = new Map();
  let everyone = [];
  let running = 0;
  let sweptAt = -Infinity;

  function sweep(now) {
    sweptAt = now;
    everyone = everyone.filter((t) => t > now - HOUR);
    for (const table of [visitors, networks]) {
      for (const [key, v] of table) {
        v.requests = v.requests.filter((t) => t > now - MINUTE);
        v.lookups = v.lookups.filter((t) => t > now - HOUR);
        if (!v.requests.length && !v.lookups.length && !v.running) {
          table.delete(key);
        }
      }
    }
  }

  const refuse = (code, retryAfter) => ({ code, retryAfter });

  return {
    sweep,
    get size() {
      return visitors.size;
    },

    // One API request. Returns a refusal, or null and counts it.
    request(key, now) {
      const network = networks.get(networkOf(key));
      const crowded = network && wait(network.requests, 600, MINUTE, now);
      if (crowded) return refuse('rate_limited', crowded);
      let v = visitors.get(key);
      if (!v) {
        // When the table is full, a new visitor is turned away. Dropping an
        // old one instead would let a flood of addresses reset its limits.
        if (visitors.size >= maxVisitors && now - sweptAt >= 1000) sweep(now);
        if (visitors.size >= maxVisitors) return refuse('busy', 60);
        v = { requests: [], lookups: [], running: 0 };
        visitors.set(key, v);
      }
      const seconds = wait(v.requests, 60, MINUTE, now);
      if (seconds) return refuse('rate_limited', seconds);
      v.requests = v.requests.filter((t) => t > now - MINUTE);
      v.requests.push(now);
      const id = networkOf(key);
      if (id) {
        const n = network ?? { requests: [], lookups: [], running: 0 };
        n.requests = n.requests.filter((t) => t > now - MINUTE);
        n.requests.push(now);
        networks.set(id, n);
      }
      return null;
    },

    // One new call to GitHub, after request(). A refusal counts nothing.
    // Otherwise call done() when the lookup ends.
    lookup(key, now) {
      const v = visitors.get(key);
      const network = networks.get(networkOf(key));
      const own = Math.max(
        wait(v.lookups, 10, MINUTE, now),
        wait(v.lookups, 60, HOUR, now),
        v.running >= 2 ? 1 : 0,
        network ? wait(network.lookups, 300, HOUR, now) : 0,
        network?.running >= 3 ? 1 : 0,
      );
      if (own) return refuse('rate_limited', own);
      const all = Math.max(
        wait(everyone, 3000, HOUR, now),
        running >= 5 ? 1 : 0,
      );
      if (all) return refuse('busy', all);
      v.lookups = v.lookups.filter((t) => t > now - HOUR);
      v.lookups.push(now);
      everyone = everyone.filter((t) => t > now - HOUR);
      everyone.push(now);
      if (network) {
        network.lookups = network.lookups.filter((t) => t > now - HOUR);
        network.lookups.push(now);
        network.running++;
      }
      v.running++;
      running++;
      return {
        done() {
          v.running--;
          if (network) network.running--;
          running--;
        },
      };
    },
  };
}
