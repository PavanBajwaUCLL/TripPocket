export interface ChecklistItem {
  id: string;
  name: string;
  isDone: boolean;
  /** Items with a lower position were added earlier. */
  position: number;
}
