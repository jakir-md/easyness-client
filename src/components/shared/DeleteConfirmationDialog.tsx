"use client";

import { Button } from "../ui/button";
import Modal from "./elements/Modal";

interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  itemName?: string;
  isDeleting?: boolean;
}

export default function DeleteConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
  title = "Confirm Deletion",
  description,
  itemName,
  isDeleting,
}: DeleteConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={() => !isDeleting && onOpenChange(false)}
      title={title}
      className="sm:max-w-md"
    >
      <p className="text-sm leading-relaxed text-ink-secondary">
        {description || (
          <>
            Are you sure you want to delete{" "}
            <strong className="font-semibold text-foreground">{itemName}</strong>
            ? This action cannot be undone.
          </>
        )}
      </p>

      <div className="mt-6 flex justify-end gap-2.5">
        <Button
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isDeleting}
        >
          Cancel
        </Button>
        <Button
          variant="destructive"
          onClick={onConfirm}
          disabled={isDeleting}
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </Button>
      </div>
    </Modal>
  );
}
