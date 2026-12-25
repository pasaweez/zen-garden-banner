import { Trans, useLingui } from '@lingui/react/macro';
import { OptionRow } from '@/components/option-row';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DEFAULTS, type Options } from '@/lib/garden';
import { TABS } from '@/lib/option-fields';

type Props = {
  options: Options;
  /** Shows the options without a change of the address, while a slider moves. */
  onPreview: (options: Options) => void;
  onChange: (options: Options) => void;
};

export function GardenOptions({ options, onPreview, onChange }: Props) {
  const { t, i18n } = useLingui();
  return (
    <section aria-label={t`Garden options`} className="min-w-0">
      <Tabs defaultValue={TABS[0].id}>
        <TabsList className="mb-2">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {i18n._(tab.name)}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((tab) => (
          <TabsContent
            key={tab.id}
            value={tab.id}
            className="grid gap-x-10 lg:grid-cols-2"
          >
            {tab.fields.map((field) => (
              <OptionRow
                key={field.key}
                field={field}
                options={options}
                onPreview={onPreview}
                onChange={onChange}
              />
            ))}
          </TabsContent>
        ))}
      </Tabs>
      <Button
        variant="ghost"
        className="mt-1 -ml-2.5"
        onClick={() => onChange({ ...DEFAULTS })}
      >
        <Trans>Reset options</Trans>
      </Button>
    </section>
  );
}
