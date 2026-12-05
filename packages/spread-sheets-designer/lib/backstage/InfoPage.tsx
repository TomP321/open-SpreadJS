import { Input } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../store.ts';
import { recordView } from '../core-internals.ts';
import { useBackstageText } from './useBackstageText.ts';

type DocPropsRecord = Record<string, unknown>;
function docProps(designer: ReturnType<typeof useDesigner>): {
  core: DocPropsRecord;
  app: DocPropsRecord;
} {
  const props = designer.getWorkbook().docProps;
  // The metadata contract has named members; the generic field editor indexes them by key.
  return {
    core: recordView(props.coreDocProps ?? {}),
    app: recordView(props.appDocProps ?? {}),
  };
}

function formatDate(value: unknown): string {
  let date: Date | null = null;
  if (value instanceof Date) date = value;
  else if (typeof value === 'string' || typeof value === 'number')
    date = new Date(value);
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : '';
}

export const InfoPage: FC = () => {
  const designer = useDesigner();
  const bs = useBackstageText();
  const [, setInfoTick] = useState(0);
  const props = docProps(designer);
  const field = (
    textKey: string,
    textFallback: string,
    placeholder: string,
    value: unknown,
    key: string,
    target: DocPropsRecord,
  ) => {
    const caption = bs(textKey, textFallback);
    return (
      <div className="gc-file-menu-info-properties-row">
        <span className="gc-file-menu-info-label">{caption}</span>
        <Input
          aria-label={caption}
          value={typeof value === 'string' ? value : ''}
          placeholder={bs(`${key}Placeholder`, placeholder)}
          onChange={(event) => {
            target[key] = event.target.value;
            setInfoTick((tick) => tick + 1);
          }}
        />
      </div>
    );
  };
  const readOnly = (textKey: string, textFallback: string, value: string) => (
    <div className="gc-file-menu-info-properties-row gc-file-menu-info-readonly">
      <span className="gc-file-menu-info-label">
        {bs(textKey, textFallback)}
      </span>
      <span className="gc-file-menu-info-value">{value}</span>
    </div>
  );
  const heading = (textKey: string, textFallback: string) => (
    <div className="gc-file-menu-info-heading">{bs(textKey, textFallback)}</div>
  );
  return (
    <div className="gc-designer-backstage-info gc-file-menu-info">
      {heading('properties', 'Properties')}
      {field(
        'title',
        'Title',
        'Add a title',
        props.core.title,
        'title',
        props.core,
      )}
      {field(
        'tags',
        'Tags',
        'Add a tag',
        props.core.keywords,
        'keywords',
        props.core,
      )}
      {field(
        'comments',
        'Comments',
        'Add comments',
        props.core.description,
        'description',
        props.core,
      )}
      {readOnly('template', 'Template', String(props.app.template ?? ''))}
      {field(
        'status',
        'Status',
        'Add text',
        props.core.contentStatus,
        'contentStatus',
        props.core,
      )}
      {field(
        'categories',
        'Categories',
        'Add a category',
        props.core.category,
        'category',
        props.core,
      )}
      {field(
        'subject',
        'Subject',
        'Specify the subject',
        props.core.subject,
        'subject',
        props.core,
      )}
      {field(
        'hyperlinkBase',
        'Hyperlink Base',
        'Add text',
        props.app.hyperlinkBase,
        'hyperlinkBase',
        props.app,
      )}
      {field(
        'company',
        'Company',
        'Specify the company',
        props.app.company,
        'company',
        props.app,
      )}
      {heading('relatedDates', 'Related Dates')}
      {readOnly(
        'lastModified',
        'Last Modified',
        formatDate(props.core.modified),
      )}
      {readOnly('created', 'Created', formatDate(props.core.created))}
      {readOnly(
        'lastPrinted',
        'Last Printed',
        formatDate(props.core.lastPrinted),
      )}
      {heading('relatedPeople', 'Related People')}
      {field(
        'manager',
        'Manager',
        'Specify the manager',
        props.app.manager,
        'manager',
        props.app,
      )}
      {field(
        'author',
        'Author',
        'Add an author',
        props.core.creator,
        'creator',
        props.core,
      )}
      {readOnly(
        'lastModifiedBy',
        'Last Modified By',
        String(props.core.lastModifiedBy ?? ''),
      )}
    </div>
  );
};
