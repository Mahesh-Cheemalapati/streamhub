import { Component, Prop, h } from '@stencil/core';

@Component({
  tag: 'row-title',
  styleUrl: 'row-title.css',
  shadow: true,
})
export class RowTitle {
  @Prop() label!: string;
  @Prop() showAll = false;
  @Prop() href?: string;

  render() {
    return (
      <div class="row-title">
        <h2 class="row-title__label">{this.label}</h2>
        {this.showAll && (
          <a class="row-title__see-all" href={this.href ?? '#'} aria-label={`See all ${this.label}`}>
            See All
          </a>
        )}
      </div>
    );
  }
}
