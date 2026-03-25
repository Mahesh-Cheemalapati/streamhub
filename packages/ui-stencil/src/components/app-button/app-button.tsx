import { Component, Prop, Event, EventEmitter, h } from '@stencil/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  tag: 'app-button',
  styleUrl: 'app-button.css',
  shadow: true,
})
export class AppButton {
  @Prop() variant: ButtonVariant = 'primary';
  @Prop() size: ButtonSize = 'md';
  @Prop() disabled = false;
  @Prop() loading = false;
  @Prop() type: 'button' | 'submit' | 'reset' = 'button';

  @Event() buttonClick!: EventEmitter<MouseEvent>;

  private handleClick = (e: MouseEvent) => {
    if (!this.disabled && !this.loading) {
      this.buttonClick.emit(e);
    }
  };

  render() {
    return (
      <button
        class={{
          'app-button': true,
          [`app-button--${this.variant}`]: true,
          [`app-button--${this.size}`]: true,
          'app-button--loading': this.loading,
          'app-button--disabled': this.disabled,
        }}
        disabled={this.disabled || this.loading}
        type={this.type}
        onClick={this.handleClick}
        aria-disabled={this.disabled || this.loading ? 'true' : undefined}
        aria-busy={this.loading ? 'true' : undefined}
      >
        {this.loading && <span class="app-button__spinner" aria-hidden="true" />}
        <slot />
      </button>
    );
  }
}
