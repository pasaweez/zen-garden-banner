# How much memory does the server need?

The container has a limit of 128 MB. Is that enough on a busy day?

Yes. The highest value was 83 MiB, and the container did not run out of memory.

| Step                                                                                 | Answers            | Memory after the step |
| ------------------------------------------------------------------------------------ | ------------------ | --------------------- |
| Start                                                                                |                    | 21 MiB                |
| 1,100 new names, 5 at a time. Each has 100 repositories with names of 100 characters | 200                | 67 MiB                |
| 9,000 more visitors, one name from the cache                                         | 200                | 72 MiB                |
| 20,000 page loads, 200 at a time                                                     | 200                | 76 MiB                |
| 20,000 more visitors. The visitor table is full at 10,000                            | 200 from the cache | 82 MiB                |
| 2,000 new names from new visitors while the table is full                            | 503, as planned    | 82 MiB                |
| 5 seconds later                                                                      |                    | 81 MiB                |

Measured on 2026-12-25 with the image built for arm64, on a Mac. The same server uses about 19 MiB at the start on the amd64 host. Slow connections and hours of traffic were not measured.

An amd64 image on an arm64 Mac is no good for this test. It runs in an emulator, starts at 54 MiB, and ran out of memory at the same limit.

## Run it

```sh
docker build -t zen-load .
node spikes/server-memory/fake-github.mjs &
docker run -d --rm --name zen-load --read-only --memory 128m --memory-swap 128m \
  -p 127.0.0.1:4198:8080 -e GITHUB_TOKEN=fake \
  -e GITHUB_GRAPHQL_URL=http://host.docker.internal:4199/graphql zen-load
node spikes/server-memory/load.mjs
docker stop zen-load && kill %1
```
