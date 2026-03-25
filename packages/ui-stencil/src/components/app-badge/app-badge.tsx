import { Component, Prop, h } from '@stencil/core';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';

@Component({
  tag: 'app-badge',
  styleUrl: 'app-badge.css',
  shadow: true,
})
export class AppBadge {
  @Prop() variant: BadgeVariant = 'default';
  @Prop() label!: string;

  render() {
    return (
      <span class={`app-badge app-badge--${this.variant}`}>
        {this.label}
      </span>
    );
  }
}
