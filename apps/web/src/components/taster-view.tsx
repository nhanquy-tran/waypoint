export type TasterViewProps = {
  locale: "en" | "vi";
  id: string;
  answers?: Record<string, string | string[]>;
  checked?: boolean;
};

export function TasterView(props: TasterViewProps): never {
  throw new Error(`not implemented: TasterView ${props.id}`);
}
