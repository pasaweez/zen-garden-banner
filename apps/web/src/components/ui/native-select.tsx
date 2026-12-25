import * as React from 'react';
import { cn } from 'cn';
import { ChevronDownIcon } from 'lucide-react';

function NativeSelect({ className, ...props }: React.ComponentProps<'select'>) {
  return (
    <div className="relative min-w-0" data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        className={cn(
          'h-11 w-full min-w-0 cursor-pointer appearance-none truncate rounded-md border border-input bg-card pr-9 pl-3.5 text-base',
          className,
        )}
        {...props}
      />
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
}

function NativeSelectOption(props: React.ComponentProps<'option'>) {
  return (
    <option
      data-slot="native-select-option"
      className="bg-[Canvas] text-[CanvasText]"
      {...props}
    />
  );
}

export { NativeSelect, NativeSelectOption };
