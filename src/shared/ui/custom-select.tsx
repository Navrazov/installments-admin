import ReactSelect, { type Props, type GroupBase, type StylesConfig, type ClassNamesConfig } from 'react-select';

export interface SelectOption {
  value: string;
  label: string;
}

type CustomSelectProps = Props<SelectOption, false, GroupBase<SelectOption>> & {
  error?: boolean;
};

const classNames: ClassNamesConfig<SelectOption, false, GroupBase<SelectOption>> = {
  control: (state) =>
    `!min-h-10 !rounded-lg !border !shadow-none !transition-all !duration-150 ${
      state.isFocused
        ? '!border-transparent !ring-2 !ring-[var(--color-ring)]'
        : '!border-[var(--color-border)]'
    } !bg-[var(--color-card)]`,
  menu: () =>
    '!rounded-xl !border !border-[var(--color-border)] !bg-[var(--color-card)] !shadow-xl !overflow-hidden !z-50 !mt-1',
  menuList: () => '!p-1',
  option: (state) =>
    `!rounded-lg !px-3 !py-2 !text-sm !cursor-pointer !transition-colors ${
      state.isSelected
        ? '!bg-[var(--color-primary)] !text-white'
        : state.isFocused
          ? '!bg-[var(--color-muted)]'
          : '!bg-transparent'
    } ${!state.isSelected ? '!text-[var(--color-foreground)]' : ''}`,
  singleValue: () => '!text-[var(--color-foreground)] !text-sm',
  placeholder: () => '!text-[var(--color-muted-foreground)] !text-sm',
  input: () => '!text-[var(--color-foreground)] !text-sm',
  indicatorSeparator: () => '!bg-[var(--color-border)]',
  dropdownIndicator: (state) =>
    `!text-[var(--color-muted-foreground)] !transition-transform !duration-200 ${state.selectProps.menuIsOpen ? '!rotate-180' : ''}`,
  clearIndicator: () => '!text-[var(--color-muted-foreground)] hover:!text-[var(--color-destructive)]',
  multiValue: () => '!bg-[var(--color-muted)] !rounded-md',
  multiValueLabel: () => '!text-[var(--color-foreground)] !text-xs',
  multiValueRemove: () => '!text-[var(--color-muted-foreground)] hover:!bg-[var(--color-destructive)] hover:!text-white !rounded-r-md',
  noOptionsMessage: () => '!text-[var(--color-muted-foreground)] !text-sm',
  loadingMessage: () => '!text-[var(--color-muted-foreground)] !text-sm',
};

const styles: StylesConfig<SelectOption, false, GroupBase<SelectOption>> = {
  control: (base) => ({ ...base, boxShadow: 'none' }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
};

export function CustomSelect({ error, ...props }: CustomSelectProps) {
  return (
    <ReactSelect<SelectOption, false, GroupBase<SelectOption>>
      unstyled={false}
      classNames={classNames}
      styles={styles}
      noOptionsMessage={() => 'Ничего не найдено'}
      loadingMessage={() => 'Загрузка...'}
      placeholder="Выберите..."
      menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
      {...props}
    />
  );
}
