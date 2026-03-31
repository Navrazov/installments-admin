import DatePicker, { registerLocale } from 'react-datepicker';
import { ru } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { forwardRef } from 'react';
import 'react-datepicker/dist/react-datepicker.css';

registerLocale('ru', ru);

interface CustomDatePickerProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  minDate?: Date;
  maxDate?: Date;
}

export function CustomDatePicker({
  value,
  onChange,
  placeholder = 'Выберите дату',
  disabled,
  className,
  id,
  minDate,
  maxDate,
}: CustomDatePickerProps) {
  const selected = value ? new Date(value + 'T00:00:00') : null;

  const handleChange = (date: Date | null) => {
    if (date) {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      onChange?.(`${yyyy}-${mm}-${dd}`);
    } else {
      onChange?.('');
    }
  };

  const CustomInput = forwardRef<HTMLButtonElement, { value?: string; onClick?: () => void }>(
    ({ value: displayValue, onClick }, ref) => (
      <button
        type="button"
        ref={ref}
        id={id}
        onClick={onClick}
        disabled={disabled}
        className={`flex h-10 w-full items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2 text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 ${
          displayValue
            ? 'text-[var(--color-foreground)]'
            : 'text-[var(--color-muted-foreground)]'
        } ${className || ''}`}
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-[var(--color-muted-foreground)]" />
        <span className="truncate">{displayValue || placeholder}</span>
      </button>
    ),
  );
  CustomInput.displayName = 'CustomDatePickerInput';

  return (
    <DatePicker
      selected={selected}
      onChange={handleChange}
      locale="ru"
      dateFormat="dd.MM.yyyy"
      customInput={<CustomInput />}
      disabled={disabled}
      minDate={minDate}
      maxDate={maxDate}
      isClearable={!!value}
      portalId="datepicker-portal"
      popperClassName="custom-datepicker-popper"
      calendarClassName="custom-datepicker-calendar"
    />
  );
}
