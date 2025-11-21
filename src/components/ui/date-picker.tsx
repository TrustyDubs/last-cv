import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

/**
 * Props for the DatePicker component
 * @interface DatePickerProps
 */
export interface DatePickerProps {
  /** The currently selected date value */
  value?: Date
  /** Callback function called when the date changes */
  onChange?: (date: Date | undefined) => void
  /** Placeholder text displayed when no date is selected */
  placeholder?: string
  /** Whether the date picker is disabled */
  disabled?: boolean
  /** Additional CSS classes to apply to the component */
  className?: string
  /** Whether to allow manual text input for dates */
  allowManualInput?: boolean
  /** Format string for displaying the date (uses date-fns format) */
  dateFormat?: string
  /** Whether to show a clear button to remove the selected date */
  allowClear?: boolean
  /** Start month for dropdown navigation */
  startMonth?: Date
  /** End month for dropdown navigation */
  endMonth?: Date
}

/**
 * A flexible date picker component with calendar popup and optional manual input.
 * 
 * Features:
 * - Calendar popup for date selection
 * - Optional manual text input mode
 * - Clear button to remove selected date
 * - Customizable date formatting
 * - Keyboard accessible
 * - Mobile-friendly design
 * 
 * @param props - The component props
 * @returns A date picker input with calendar popup
 * 
 * @example
 * ```tsx
 * // Basic usage
 * <DatePicker
 *   value={selectedDate}
 *   onChange={setSelectedDate}
 *   placeholder="Select a date"
 * />
 * ```
 * 
 * @example
 * ```tsx
 * // With custom formatting and no manual input
 * <DatePicker
 *   value={selectedDate}
 *   onChange={setSelectedDate}
 *   allowManualInput={false}
 *   dateFormat="MM/dd/yyyy"
 *   placeholder="Pick date"
 * />
 * ```
 * 
 * @example
 * ```tsx
 * // Disabled with no clear button
 * <DatePicker
 *   value={selectedDate}
 *   onChange={setSelectedDate}
 *   disabled={true}
 *   allowClear={false}
 * />
 * ```
 */
export function DatePicker({
  value,
  onChange,
  placeholder = "Now",
  disabled = false,
  className,
  allowManualInput = true,
  dateFormat = "PPP",
  allowClear = true,
  startMonth = new Date(2000, 0),
  endMonth = new Date(2040, 11)
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState("")

  // Update input value when date changes
  React.useEffect(() => {
    if (value) {
      setInputValue(format(value, "yyyy-MM-dd"))
    } else {
      setInputValue("")
    }
  }, [value])

  /**
   * Handles manual text input changes and attempts to parse as date
   * @param e - The input change event
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
    
    // Try to parse the date
    if (newValue) {
      const parsedDate = new Date(newValue)
      if (!isNaN(parsedDate.getTime())) {
        onChange?.(parsedDate)
      }
    } else {
      onChange?.(undefined)
    }
  }

  /**
   * Handles date selection from the calendar popup
   * @param date - The selected date or undefined to clear
   */
  const handleCalendarSelect = (date: Date | undefined) => {
    onChange?.(date)
    setOpen(false)
  }

  /**
   * Handles clearing the selected date
   * @param e - The click event
   */
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange?.(undefined)
  }

  if (allowManualInput) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className={cn("relative", className)}>
            <Input
              type="text"
              value={value ? format(value, "MMM dd, yyyy") : ""}
              placeholder={placeholder}
              disabled={disabled}
              className={cn("pr-10", allowClear && value && "pr-16")}
              readOnly
            />
            {allowClear && value && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-8 top-0 h-full px-1 hover:bg-transparent"
                onClick={handleClear}
                disabled={disabled}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
              disabled={disabled}
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={handleCalendarSelect}
            disabled={disabled}
            initialFocus
            captionLayout="dropdown"
            startMonth={startMonth}
            endMonth={endMonth}
          />
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? format(value, dateFormat) : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={handleCalendarSelect}
          disabled={disabled}
          initialFocus
          //captionLayout="dropdown"
          startMonth={startMonth}
          endMonth={endMonth}
        />
      </PopoverContent>
    </Popover>
  )
}
