import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  AfterViewChecked,
  OnChanges,
  OnDestroy,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmDialogComponent implements AfterViewChecked, OnChanges, OnDestroy {
  @Input() title = 'Confirm';
  @Input() message = 'Are you sure?';
  @Input() visible = false;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  @ViewChild('cancelBtn') cancelBtn!: ElementRef<HTMLButtonElement>;
  @ViewChild('dialogCard') dialogCard!: ElementRef<HTMLDivElement>;

  private previouslyFocusedElement: HTMLElement | null = null;
  private needsFocus = false;

  ngAfterViewChecked(): void {
    if (this.visible && this.needsFocus && this.cancelBtn) {
      this.previouslyFocusedElement = document.activeElement as HTMLElement;
      this.cancelBtn.nativeElement.focus();
      this.needsFocus = false;
    }
  }

  ngOnDestroy(): void {
    this.restoreFocus();
  }

  onConfirm(): void {
    this.confirmed.emit();
    this.restoreFocus();
  }

  onCancel(): void {
    this.cancelled.emit();
    this.restoreFocus();
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.onCancel();
      return;
    }

    if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  /** Called when visible changes from parent — triggers focus on next view check */
  ngOnChanges(): void {
    if (this.visible) {
      this.needsFocus = true;
    }
  }

  private trapFocus(event: KeyboardEvent): void {
    if (!this.dialogCard) {
      return;
    }

    const focusableElements = this.dialogCard.nativeElement.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length === 0) {
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey) {
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  }

  private restoreFocus(): void {
    if (this.previouslyFocusedElement) {
      this.previouslyFocusedElement.focus();
      this.previouslyFocusedElement = null;
    }
  }
}
