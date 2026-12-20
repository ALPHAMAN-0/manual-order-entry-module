"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useApi } from "@/client/use-api";
import { Button } from "@/components/ui/Button";
import { controlClass } from "@/components/ui/Field";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import type { Customer } from "@/lib/types";

const TYPING_DELAY = 200;

interface CustomerPickerProps {
  customer: Customer | null;
  onSelect: (customer: Customer | null) => void;
}

export function CustomerPicker({ customer, onSelect }: CustomerPickerProps) {
  const [hasInteracted, setHasInteracted] = useState(false);

  function select(next: Customer | null): void {
    setHasInteracted(true);
    onSelect(next);
  }

  if (!customer) return <CustomerSearch autoFocus={hasInteracted} onSelect={select} />;

  return (
    <div
      data-testid="selected-customer"
      className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-canvas px-4 py-3"
    >
      <div className="min-w-0 text-sm">
        <p className="font-medium">
          {customer.name} <span className="font-normal tabular-nums text-muted">{customer.phone}</span>
        </p>
        <p className="break-words text-muted">{customer.address}</p>
      </div>
      <Button autoFocus={hasInteracted} onClick={() => select(null)}>
        Change customer
      </Button>
    </div>
  );
}

interface CustomerSearchProps {
  autoFocus: boolean;
  onSelect: (customer: Customer) => void;
}

function CustomerSearch({ autoFocus, onSelect }: CustomerSearchProps) {
  const id = useId();
  const listId = `${id}-list`;
  const [text, setText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const path = isOpen ? `/api/customers?search=${encodeURIComponent(text)}` : null;
  const { data, error, isLoading, reload } = useApi<Customer[]>(path, text ? TYPING_DELAY : 0);

  const customers = error ? [] : (data ?? []);
  const activeCustomer = isOpen ? customers[activeIndex] : undefined;

  const activeOptionRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    activeOptionRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function handleKeyDown(event: KeyboardEvent): void {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else if (customers.length > 0) {
          const step = event.key === "ArrowDown" ? 1 : -1;
          setActiveIndex((activeIndex + step + customers.length) % customers.length);
        }
        break;
      }
      case "Enter":
        event.preventDefault();
        if (activeCustomer && !isLoading) onSelect(activeCustomer);
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        Customer
      </label>
      <input
        id={id}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeCustomer ? `${id}-${activeCustomer.id}` : undefined}
        autoComplete="off"
        autoFocus={autoFocus}
        maxLength={100}
        placeholder="Search by name or phone number"
        className={controlClass}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setActiveIndex(0);
          setIsOpen(true);
        }}
        onClick={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
      />
      {isOpen ? (
        <div
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-10 mt-1 max-h-72 overflow-y-auto rounded-md border border-line bg-white py-1 text-sm shadow-lg"
        >
          <ul id={listId} role="listbox" aria-label="Customers">
            {customers.map((customer, index) => (
              <li
                key={customer.id}
                ref={index === activeIndex ? activeOptionRef : undefined}
                id={`${id}-${customer.id}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => onSelect(customer)}
                className="flex cursor-pointer flex-wrap justify-between gap-x-4 px-3 py-2 aria-selected:bg-canvas"
              >
                <span className="font-medium">{customer.name}</span>
                <span className="tabular-nums text-muted">{customer.phone}</span>
              </li>
            ))}
          </ul>
          <div aria-live="polite">
            {isLoading && customers.length === 0 ? (
              <SkeletonGroup label="Loading customers…" testId="customers-skeleton">
                {["w-28", "w-36", "w-24"].map((width) => (
                  <div key={width} className="flex justify-between gap-x-4 px-3 py-2.5">
                    <Skeleton className={`h-4 ${width}`} />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </SkeletonGroup>
            ) : null}
            {error ? (
              <p className="px-3 py-2 text-red-700">
                {error}{" "}
                <button type="button" onClick={reload} className="cursor-pointer font-medium underline">
                  Try again
                </button>
              </p>
            ) : null}
            {!isLoading && !error && customers.length === 0 ? (
              <p className="px-3 py-2 text-muted">
                No customer found. Use “+ Create New Customer” to add one.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
