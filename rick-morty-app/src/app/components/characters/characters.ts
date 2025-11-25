import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RickMortyService } from '../../services/rick-morty.service';
import { FavoritesService } from '../../services/favorites.service';
import { ToastService } from '../../services/toast.service';
import { SeoService } from '../../services/seo.service';
import { Character } from '../../models/character.model';
import { Subject, takeUntil } from 'rxjs';
import { CharacterSkeletonComponent } from '../character-skeleton/character-skeleton';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

@Component({
  selector: 'app-characters',
  imports: [CommonModule, FormsModule, RouterLink, CharacterSkeletonComponent],
  templateUrl: './characters.html',
  styleUrl: './characters.css',
  animations: [
    trigger('listAnimation', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger(50, [
            animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class Characters implements OnInit, OnDestroy {
  characters: Character[] = [];
  loading: boolean = false;
  error: string = '';
  currentPage: number = 1;
  totalPages: number = 1;
  searchName: string = '';
  
  // Filtros avanzados
  statusFilter: string = '';
  speciesFilter: string = '';
  genderFilter: string = '';
  showFilters: boolean = false;
  showFavoritesOnly: boolean = false;

  private destroy$ = new Subject<void>();

  private rickMortyService = inject(RickMortyService);
  public favoritesService = inject(FavoritesService);
  private toastService = inject(ToastService);
  private seoService = inject(SeoService);

  ngOnInit(): void {
    this.seoService.setMetaTags({
      title: 'Characters',
      description: 'Explore all characters from the Rick and Morty universe. Filter by status, species, and gender.',
    });
    this.loadCharacters();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCharacters(): void {
    if (this.showFavoritesOnly) {
      this.characters = this.favoritesService.getFavorites();
      this.loading = false;
      return;
    }

    this.loading = true;
    this.error = '';
    
    const filters = {
      status: this.statusFilter || undefined,
      species: this.speciesFilter || undefined,
      gender: this.genderFilter || undefined
    };

    const observable = this.searchName
      ? this.rickMortyService.searchCharacters(this.searchName, this.currentPage)
      : this.rickMortyService.getCharacters(this.currentPage, filters);

    observable
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.characters = response.results;
          this.totalPages = response.info.pages;
          this.loading = false;
        },
        error: (err) => {
          this.error = 'No characters found with the selected filters.';
          this.characters = [];
          this.loading = false;
          this.toastService.error('Error loading characters');
          console.error(err);
        }
      });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadCharacters();
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadCharacters();
  }

  clearFilters(): void {
    this.statusFilter = '';
    this.speciesFilter = '';
    this.genderFilter = '';
    this.searchName = '';
    this.showFavoritesOnly = false;
    this.currentPage = 1;
    this.loadCharacters();
  }

  toggleFavorite(character: Character, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    
    const wasFavorite = this.favoritesService.isFavorite(character.id);
    this.favoritesService.toggleFavorite(character);
    
    if (wasFavorite) {
      this.toastService.info(`${character.name} removed from favorites`);
    } else {
      this.toastService.success(`${character.name} added to favorites!`);
    }

    if (this.showFavoritesOnly) {
      this.loadCharacters();
    }
  }

  isFavorite(id: number): boolean {
    return this.favoritesService.isFavorite(id);
  }

  toggleFavoritesView(): void {
    this.showFavoritesOnly = !this.showFavoritesOnly;
    this.currentPage = 1;
    this.loadCharacters();
    
    if (this.showFavoritesOnly) {
      this.toastService.info('Showing favorites only');
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadCharacters();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadCharacters();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadCharacters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'alive':
        return 'bg-success';
      case 'dead':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  getPaginationArray(): number[] {
    const maxVisible = 5;
    const pages: number[] = [];
    
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }
}
