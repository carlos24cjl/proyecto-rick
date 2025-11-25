import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);

  setTitle(title: string): void {
    this.title.setTitle(`${title} | Rick and Morty Explorer`);
  }

  setMetaTags(config: {
    title?: string;
    description?: string;
    image?: string;
    url?: string;
  }): void {
    if (config.title) {
      this.setTitle(config.title);
      this.meta.updateTag({ property: 'og:title', content: config.title });
      this.meta.updateTag({ name: 'twitter:title', content: config.title });
    }

    if (config.description) {
      this.meta.updateTag({ name: 'description', content: config.description });
      this.meta.updateTag({ property: 'og:description', content: config.description });
      this.meta.updateTag({ name: 'twitter:description', content: config.description });
    }

    if (config.image) {
      this.meta.updateTag({ property: 'og:image', content: config.image });
      this.meta.updateTag({ name: 'twitter:image', content: config.image });
    }

    if (config.url) {
      this.meta.updateTag({ property: 'og:url', content: config.url });
    }
  }

  setCharacterMeta(name: string, image: string, description: string): void {
    this.setMetaTags({
      title: name,
      description: description,
      image: image
    });
  }
}
