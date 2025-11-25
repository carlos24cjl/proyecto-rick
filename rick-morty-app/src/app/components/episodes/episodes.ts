import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate, stagger, query } from '@angular/animations';
import { RickMortyService } from '../../services/rick-morty.service';
import { SeoService } from '../../services/seo.service';
import { Episode } from '../../models/episode.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-episodes',
  imports: [CommonModule, FormsModule],
  templateUrl: './episodes.html',
  styleUrl: './episodes.css',
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('staggerCards', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(30px)' }),
          stagger(50, [
            animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class Episodes implements OnInit, OnDestroy {
  private rickMortyService = inject(RickMortyService);
  private seoService = inject(SeoService);
  
  episodes: Episode[] = [];
  filteredEpisodes: Episode[] = [];
  loading: boolean = false;
  error: string = '';
  currentPage: number = 1;
  totalPages: number = 1;
  searchTerm: string = '';
  selectedSeason: string = '';
  seasons: string[] = [];
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.seoService.setTitle('Episodes - Rick and Morty Explorer');
    this.seoService.setMetaTags({
      description: 'Browse all Rick and Morty episodes across all seasons. Watch interdimensional adventures!'
    });
    this.loadEpisodes();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadEpisodes(): void {
    this.loading = true;
    this.error = '';

    this.rickMortyService.getEpisodes(this.currentPage)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.episodes = response.results;
          this.filteredEpisodes = this.episodes;
          this.totalPages = response.info.pages;
          this.loading = false;
          this.extractSeasons();
          this.applyFilters();
        },
        error: (err) => {
          this.error = 'Error loading episodes. Please try again.';
          this.loading = false;
          console.error(err);
        }
      });
  }

  extractSeasons(): void {
    const seasonsSet = new Set<string>();
    this.episodes.forEach(ep => {
      const season = this.getSeasonFromEpisode(ep.episode);
      if (season !== '?') {
        seasonsSet.add(season);
      }
    });
    this.seasons = Array.from(seasonsSet).sort((a, b) => parseInt(a) - parseInt(b));
  }

  applyFilters(): void {
    let filtered = [...this.episodes];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(ep => 
        ep.name.toLowerCase().includes(term) ||
        ep.episode.toLowerCase().includes(term)
      );
    }

    if (this.selectedSeason) {
      filtered = filtered.filter(ep => 
        this.getSeasonFromEpisode(ep.episode) === this.selectedSeason
      );
    }

    this.filteredEpisodes = filtered;
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onSeasonChange(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedSeason = '';
    this.applyFilters();
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadEpisodes();
      window.scrollTo(0, 0);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadEpisodes();
      window.scrollTo(0, 0);
    }
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadEpisodes();
    window.scrollTo(0, 0);
  }

  getSeasonFromEpisode(episodeCode: string): string {
    const season = episodeCode.match(/S(\d+)/);
    return season ? season[1] : '?';
  }

  getEpisodeNumber(episodeCode: string): string {
    const episode = episodeCode.match(/E(\d+)/);
    return episode ? episode[1] : '?';
  }

  getSeasonBadgeClass(season: string): string {
    const seasonNum = parseInt(season);
    const colors = ['primary', 'success', 'warning', 'info', 'danger', 'secondary'];
    return colors[(seasonNum - 1) % colors.length];
  }
}
