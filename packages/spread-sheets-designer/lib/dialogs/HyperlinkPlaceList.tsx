import { Flex, Listy, Typography, theme } from 'antd';
import type { FC, KeyboardEvent } from 'react';

interface HyperlinkPlaceListProps {
  label: string;
  places: { id: string; label: string; reference: string }[];
  onSelect: (reference: string) => void;
}

function navigate(event: KeyboardEvent<HTMLElement>): void {
  if (
    !(event.target instanceof HTMLElement) ||
    !event.target.matches('[role=option]')
  )
    return;
  const options = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role=option]'),
  );
  const index = options.indexOf(event.target);
  let next = index;
  switch (event.key) {
    case ' ':
      break;
    case 'ArrowUp':
    case 'ArrowLeft':
      if (options.length < 2) return;
      next = Math.max(0, index - 1);
      break;
    case 'ArrowDown':
    case 'ArrowRight':
      if (options.length < 2) return;
      next = Math.min(options.length - 1, index + 1);
      break;
    default:
      return;
  }
  event.preventDefault();
  event.stopPropagation();
  options[next]?.focus();
  options[next]?.click();
}

export const HyperlinkPlaceList: FC<HyperlinkPlaceListProps> = ({
  label,
  places,
  onSelect,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex vertical gap="small">
      <Typography.Text>{label}</Typography.Text>
      <Flex role="listbox" aria-label={label} vertical onKeyDown={navigate}>
        <Listy
          items={places}
          rowKey="id"
          virtual={false}
          height={token.controlHeight * 3}
          itemRender={(place) => (
            <Typography.Text
              role="option"
              aria-label={place.label}
              tabIndex={0}
              style={{ cursor: 'pointer' }}
              ellipsis
              onClick={() => onSelect(place.reference)}
            >
              {place.label}
            </Typography.Text>
          )}
        />
      </Flex>
    </Flex>
  );
};
