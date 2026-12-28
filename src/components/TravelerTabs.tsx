import { EditableTabs } from './EditableTabs';

interface TravelerTabsProps {
  names: string[];
  selected: string;
  onSelect: (name: string) => void;
  /** Called when the selected traveler is tapped again. */
  onEdit: () => void;
  onAdd: () => void;
}

/** Switches between the travelers of a flight. A name is unique on a flight. */
export function TravelerTabs({
  names,
  selected,
  onSelect,
  onEdit,
  onAdd,
}: TravelerTabsProps) {
  return (
    <EditableTabs
      tabs={names.map((name) => ({ id: name, label: name }))}
      selectedId={selected}
      onSelect={onSelect}
      onEdit={onEdit}
      addLabel="Add traveler"
      onAdd={onAdd}
      tabTestID="traveler-tab"
      addTestID="add-traveler-button"
    />
  );
}
