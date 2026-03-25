import { Component, Prop, h } from '@stencil/core';

export type SkeletonVariant = 'card' | 'text' | 'circle' | 'banner';

@Component({
  tag: 'loading-skeleton',
  styleUrl: 'loading-skeleton.css',
  shadow: true,
})
export class LoadingSkeleton {
  @Prop() variant: SkeletonVariant = 'card';
  @Prop() width?: string;
  @Prop() height?: string;
  @Prop() count = 1;

  render() {
    const items = Array.from({ length: this.count }, (_, i) => i);
    const style: Record<string, string> = {};
    if (this.width) style['width'] = this.width;
    if (this.height) style['height'] = this.height;

    return (
      <div class="skeleton-container" role="status" aria-label="Loading content...">
        <span class="sr-only">Loading...</span>
        {items.map(i => (
          <div
            key={i}
            class={`skeleton skeleton--${this.variant}`}
            style={style}
            aria-hidden="true"
          />
        ))}
      </div>
    );
  }
}
