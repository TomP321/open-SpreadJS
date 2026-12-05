---
name: riskapp-components
description: Use when writing or editing a React component in this Riskapp project (app or library) — FC<Props> typing, antd-first rule, single responsibility and composition, extracting .map() items, props vs Context (no prop drilling), props typing when extending antd components, compound components, responsive layout, tables (useXxxTableColumns), modal/drawer unmount (destroyOnHidden), inline styles via theme.useToken.
---

# Componenti

Dove mettere i file: `riskapp-structure`. Stile del codice: `riskapp-code-style`.
`REGOLA` = sempre.

## Tipizzazione: sempre `FC<XxxProps>` (REGOLA)

Ogni componente si dichiara come `FC<InterfacciaPropDelComponente>` (`import type { FC }
from 'react'`), con la sua interfaccia di props dedicata e nominata `XxxProps`; senza
props, `FC`. Le props si destrutturano nel parametro, non si annotano inline.

```tsx
export interface ReportSummaryProps {
  report: Report;
}

export const ReportSummary: FC<ReportSummaryProps> = ({ report }) => (
  <Typography.Text>{report.name}</Typography.Text>
);
```

## Ant Design prima di tutto (REGOLA)

L'interfaccia si costruisce **solo con componenti antd** (e le librerie `@riskapp-it/*` già in uso). Prima di scrivere markup a mano (`div` stilati, tabelle,
liste, card, badge, spaziature) cerca il componente antd che lo fa: `Flex`, `Space`,
`Row`/`Col`, `Card`, `List`, `Descriptions`, `Typography`, `Tag`, `Empty`... Un elemento
HTML grezzo con stile custom è ammesso solo quando antd non offre nulla di equivalente.
Non introdurre altre librerie UI.

## Un componente = una responsabilità (REGOLA)

Un file, un componente. Se un componente fa due cose, sono due componenti che si
**compongono**.

Esempio: un pulsante che apre una modal **non** contiene la modal. Il pulsante gestisce
solo il click; la modal è il suo componente, e il punto che li usa li compone:

```tsx
// sbagliato: il bottone implementa anche la modal
export const CreateItemButton: FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Nuovo</Button>
      <Modal open={open} onOk={() => setOpen(false)}>
        {/* contenuto... */}
      </Modal>
    </>
  );
};

// giusto: la modal è un componente a sé, il bottone la compone
export const CreateItemModal: FC<CreateItemModalProps> = (props) => (
  <Modal {...props}>{/* contenuto... */}</Modal>
);

export const CreateItemModalButton: FC<CreateItemModalButtonProps> = (
  props,
) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button {...props} onClick={() => setOpen(true)}>
        Nuovo
      </Button>
      <CreateItemModal
        open={open}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
};
```

Stesso principio per tabelle, card, form: un componente fa una cosa sola e le sue parti si
compongono. Lo stato che serve a comporre (aperto/chiuso, selezione) vive nel punto in cui
si compone.

## `.map()` nel render: l'item è un componente (REGOLA)

Se dentro un `.map()` del render devi **definire variabili** per renderizzare l'item
(`const`, calcoli, condizioni), il corpo del map va estratto in un componente. Il `.map()`
resta solo `items.map((item) => <XxxItem key={item.id} item={item} />)`.

```tsx
// sbagliato
{
  claims.map((claim) => {
    const isOverdue = dayjs(claim.dueDate).isBefore(dayjs());
    return (
      <List.Item key={claim.id}>
        {isOverdue ? <Tag color="red">Scaduto</Tag> : claim.name}
      </List.Item>
    );
  });
}

// giusto
{
  claims.map((claim) => <ClaimListItem key={claim.id} claim={claim} />);
}
```

## Props o Context: niente prop drilling (REGOLA)

Un componente riusabile ha **poche props, chiare**. Cosa va dove:

- **Props**: parametri "diretti", noti nel momento in cui il componente viene istanziato.
  Es. `AppHeader` riceve `title` e `menuItems`.
- **Context**: informazioni o funzioni che servono a livelli diversi dell'albero, o che
  cambiano a runtime indipendentemente da chi istanzia il componente. Es. il colore di
  sfondo di `AppHeader` con un tema dinamico non è una prop: si legge da un context.

```tsx
// props: quello che chi istanzia conosce già
<AppHeader title="Sinistri" menuItems={menuItems} />;

// context: dato trasversale, letto dove serve tramite l'hook consumer
const { headerBackground } = useThemeSettings();
```

- Se una prop viene solo inoltrata a un figlio (o al nipote) senza usarla, è prop
  drilling: sposta quell'informazione in un context e leggila dove serve.
- Se un componente supera una manciata di props, spesso ha più di una responsabilità
  (vedi sopra) o va scomposto in parti da comporre.
- Il context si crea e si consuma come da `riskapp-structure` (hook consumer dedicato,
  provider al livello più basso che copre i consumer).

## Props di un componente che estende antd (REGOLA)

Ogni componente che wrappa o estende un componente antd (es. `ReportCard` su `Card`) ha una
interfaccia/tipo di props che **estende quelle di antd**: chi lo usa mantiene tutte le prop
originali (`className`, `onClick`, `loading`, ...) e le inoltra con `{...props}`. Il tipo si
esporta insieme al componente (`XxxProps`).

```tsx
export interface ReportCardProps extends CardProps {
  report: Report;
}

export const ReportCard: FC<ReportCardProps> = ({ report, ...props }) => (
  <Card title={report.name} {...props}>
    {report.description}
  </Card>
);
```

- Prop che il componente controlla e non vuoi esporre: `Omit<CardProps, 'title'>`.
- Prop che il componente ridefinisce con un altro significato (es. `onOk` di una modal):
  `Omit<ModalProps, 'onOk'> & { onOk?: (values: XxxFormValues) => void }`.
- Non ridichiarare a mano prop che antd già tipizza.

## Compound components (quando serve un pezzo di interfaccia riusabile)

Quando devi strutturare un pezzo di UI riusabile fatto di sotto-parti coordinate (una
lista ad hoc con item ad hoc, una card con header/body/actions), usa un **compound
component**: un componente radice con le parti agganciate come proprietà statiche, invece
di una sola prop `items`/`render` piena di configurazione.

```tsx
// ClaimList.tsx
const ClaimListRoot: FC<ClaimListProps> = (props) => <List {...props} />;

export const ClaimList = Object.assign(ClaimListRoot, {
  Item: ClaimListItem,
  ItemActions: ClaimListItemActions,
});

// uso
<ClaimList
  dataSource={claims}
  renderItem={(claim) => (
    <ClaimList.Item claim={claim}>
      <ClaimList.ItemActions onEdit={handleEdit} />
    </ClaimList.Item>
  )}
/>;
```

- Ogni parte resta un componente con una sola responsabilità, in un suo file, con le proprie
  `XxxProps` (che estendono l'antd corrispondente, vedi sopra).
- Le parti condividono stato solo se serve, via Context del compound (con hook consumer che
  lancia se manca il provider: `riskapp-structure` → Context custom).
- Non usarli di default: per un componente semplice bastano le props.

## Layout che scala (REGOLA)

Ogni vista deve reggere qualunque viewport senza rompersi:

- Testi lunghi **troncati** (`Typography.Text` con `ellipsis`, con `tooltip` se serve il
  testo intero): mai testo che esce dal contenitore.
- Nessuna sovrapposizione tra componenti: `Flex`/`Row`/`Col` con `wrap` e breakpoint
  (`xs`/`md`/...) invece di larghezze fisse; `Grid.useBreakpoint()` dove serve cambiare
  struttura.
- Adattando una vista desktop a viewport piccola puoi **riorganizzare il layout**:
  nascondi o sposta parti secondarie (colonne di tabella, pannelli laterali → drawer, azioni
  → menu) per ridurre il carico cognitivo, invece di comprimere tutto.

## Tabelle: colonne in `useXxxTableColumns` (REGOLA)

La configurazione delle colonne non sta nel componente tabella: va in un hook dedicato
`useXxxTableColumns` (file in `hooks/` o accanto alla tabella) che restituisce le
`columns` tipizzate. La tabella (`XxxTable`) lo chiama e basta; il rendering di celle
non banali è a sua volta un componente.

```tsx
export const useClaimTableColumns = (): TableColumnsType<Claim> => [
  { title: 'Numero', dataIndex: 'number', ellipsis: true },
  {
    title: 'Stato',
    dataIndex: 'status',
    render: (status) => <ClaimStatusTag status={status} />,
  },
];

export const ClaimTable: FC<ClaimTableProps> = (props) => {
  const columns = useClaimTableColumns();
  return <Table<Claim> columns={columns} rowKey="id" {...props} />;
};
```

## Modal e drawer: `destroyOnHidden`, mai `key` (REGOLA)

Per azzerare lo stato di un drawer o una modal alla chiusura **non usare `key`** per
forzare il rimontaggio. Usa la prop `destroyOnHidden` di antd e, se contiene un form,
`form.resetFields()` (o l'equivalente di reset per lo stato interno) alla chiusura.

```tsx
<Modal destroyOnHidden afterClose={form.resetFields} {...props}>
  <Form form={form}>...</Form>
</Modal>
```

## Stili inline: sempre dai token (`theme.useToken`) (REGOLA)

Quando serve uno stile inline che antd non copre (un bordo, uno sfondo, una spaziatura su un
`div` di layout), leggi i valori dal tema con `theme.useToken()` invece di scrivere colori o
misure a mano: così segue il `ConfigProvider` (e un eventuale dark mode).

```tsx
import { theme } from 'antd';

const { token } = theme.useToken();

<div
  style={{
    padding: token.paddingMD,
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: token.borderRadius,
  }}
/>;
```

Mai `#fff`, `16px` o `rgba(...)` hardcoded in `style`: se il token non esiste, il valore va
aggiunto al `theme` del `ConfigProvider`, non al componente.
