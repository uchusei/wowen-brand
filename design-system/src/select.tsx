"use client";

import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { FieldProps } from "./fields.js";
import { Check, ChevronDown } from "./icons/index.js";
import { classNames } from "./polymorphic.js";

export type SelectProps = FieldProps & Omit<ComponentPropsWithRef<"select">, "className" | "multiple" | "size">;

type Option = { disabled: boolean; label: string; selected: boolean };

/** Space between the field and the list, and between the list and the edge of the window. */
const gap = 8;
const typingPause = 600;

/**
 * Takes `option` elements as children.
 *
 * The field is a real select element, so forms, labels, autofill, and validation work as usual. With a mouse or a
 * keyboard it opens a WOWEN list instead of the system menu. On a touch screen the system picker is kept, because
 * it is made for fingers.
 */
export function Select({ className, id, label, onKeyDown, onMouseDown, onPointerDown, ref, ...props }: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const listId = `${selectId}-list`;
  const labelId = `${selectId}-label`;
  const select = useRef<HTMLSelectElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const isTouch = useRef(false);
  const typed = useRef({ text: "", time: 0 });
  const [options, setOptions] = useState<readonly Option[]>([]);
  const [active, setActive] = useState(-1);
  const isOpen = options.length > 0;

  useImperativeHandle(ref, () => select.current as HTMLSelectElement);

  useLayoutEffect(() => {
    const field = select.current;
    const popover = list.current;
    if (!isOpen || !field || !popover) return;

    const place = () => {
      const { bottom, left, top, width } = field.getBoundingClientRect();
      popover.style.maxHeight = "";
      const above = top - gap * 2;
      const below = window.innerHeight - bottom - gap * 2;
      const opensUp = popover.offsetHeight > below && above > below;
      const height = Math.min(popover.offsetHeight, opensUp ? above : below);
      popover.style.maxHeight = `${height}px`;
      popover.style.width = `${width}px`;
      popover.style.left = `${left}px`;
      popover.style.top = `${opensUp ? top - gap - height : bottom + gap}px`;
    };
    const placeAfterScroll = (event: Event) => {
      if (event.target !== popover) place();
    };

    popover.showPopover();
    place();
    popover.focus({ preventScroll: true });
    window.addEventListener("scroll", placeAfterScroll, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", placeAfterScroll, true);
      window.removeEventListener("resize", place);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, isOpen]);

  const open = () => {
    const field = select.current;
    if (!field || field.disabled) return;
    setOptions([...field.options].map(({ disabled, label: text, selected }) => ({ disabled, label: text, selected })));
    setActive(field.selectedIndex);
  };
  const close = () => {
    setOptions([]);
    select.current?.focus({ preventScroll: true });
  };
  const choose = (index: number) => {
    const field = select.current;
    if (!field || !options[index] || options[index].disabled) return;
    if (field.selectedIndex !== index) {
      field.selectedIndex = index;
      field.dispatchEvent(new Event("input", { bubbles: true }));
      field.dispatchEvent(new Event("change", { bubbles: true }));
    }
    close();
  };
  /** The nearest option that can be chosen, from an index and onwards in a direction. */
  const moveTo = (from: number, direction: 1 | -1) => {
    for (let index = from; index >= 0 && index < options.length; index += direction) {
      if (!options[index].disabled) return setActive(index);
    }
  };
  const findTyped = (character: string, time: number) => {
    const text = time - typed.current.time < typingPause ? typed.current.text + character : character;
    typed.current = { text, time };
    const matches = ({ disabled, label: option }: Option) => !disabled && option.toLocaleLowerCase().startsWith(text.toLocaleLowerCase());
    // A single letter goes on to the next match. More letters narrow down the current one.
    const start = text.length === 1 ? active + 1 : Math.max(active, 0);
    const next = options.findIndex((option, index) => index >= start && matches(option));
    const match = next === -1 ? options.findIndex(matches) : next;
    if (match !== -1) setActive(match);
  };

  const handleFieldKeyDown = (event: KeyboardEvent<HTMLSelectElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
    if ([" ", "ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      open();
    }
  };
  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // Focus is back in the field before the browser moves on to the next one.
    if (event.key === "Tab") return close();
    const isTyping = event.key.length === 1 && (event.key !== " " || event.timeStamp - typed.current.time < typingPause);
    if (isTyping) findTyped(event.key, event.timeStamp);
    else if (event.key === "ArrowDown") moveTo(active + 1, 1);
    else if (event.key === "ArrowUp") moveTo(active - 1, -1);
    else if (event.key === "Home") moveTo(0, 1);
    else if (event.key === "End") moveTo(options.length - 1, -1);
    else if (event.key === "Enter" || event.key === " ") choose(active);
    else if (event.key === "Escape") close();
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className={classNames("form-field", className)}>
      <label className="form-label text-label-16" htmlFor={selectId} id={labelId}>{label}</label>
      <span className="select-control" data-open={isOpen}>
        <select
          {...props}
          className="form-control text-label-14"
          id={selectId}
          onKeyDown={handleFieldKeyDown}
          onPointerDown={(event: PointerEvent<HTMLSelectElement>) => {
            onPointerDown?.(event);
            isTouch.current = event.pointerType === "touch";
          }}
          onMouseDown={(event) => {
            onMouseDown?.(event);
            if (event.defaultPrevented || event.button !== 0 || isTouch.current) return;
            event.preventDefault();
            if (isOpen) close();
            else open();
          }}
          ref={select}
        />
        <ChevronDown />
      </span>
      {isOpen ? (
        <ul
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          aria-labelledby={labelId}
          className="select-list text-label-14"
          id={listId}
          onBlur={() => setOptions([])}
          onKeyDown={handleListKeyDown}
          popover="manual"
          ref={list}
          role="listbox"
          tabIndex={-1}
        >
          {options.map((option, index) => (
            <li
              aria-disabled={option.disabled || undefined}
              aria-selected={option.selected}
              className="select-option"
              data-active={index === active}
              id={`${listId}-${index}`}
              key={index}
              onClick={() => choose(index)}
              onPointerMove={() => { if (!option.disabled && index !== active) setActive(index); }}
              role="option"
            >
              <span>{option.label}</span>
              {option.selected ? <Check /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
