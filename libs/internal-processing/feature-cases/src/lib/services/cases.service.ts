import { Injectable, computed, signal } from '@angular/core';
import {
  ALL_BANKS,
  ALL_STATUSES,
  ALL_TAGS,
  Case,
  CaseFilters,
  IP_STATUSES,
  MOCK_DATA,
  NR_STATUSES,
  STATUS_STYLES,
  StatusStyle,
  TAG_COLOR_MAP,
  TAG_PALETTE,
  TagColor,
} from '@prypco/internal-processing-domain';

@Injectable({ providedIn: 'root' })
export class CasesService {
  private readonly _activeTab = signal<string>('In Progress');
  private readonly _sortDir = signal<'asc' | 'desc'>('desc');
  private readonly _selectedIds = signal<Set<number>>(new Set());
  private readonly _openDD = signal<string | null>(null);
  private readonly _filters = signal<CaseFilters>({ search: '', bank: '', status: '', tag: '' });

  readonly activeTab = this._activeTab.asReadonly();
  readonly sortDir = this._sortDir.asReadonly();
  readonly selectedIds = this._selectedIds.asReadonly();
  readonly openDD = this._openDD.asReadonly();
  readonly filters = this._filters.asReadonly();

  readonly totalCases = MOCK_DATA.length;
  readonly allBanks = ALL_BANKS;
  readonly allStatuses = ALL_STATUSES;
  readonly allTags = ALL_TAGS;

  readonly filtered = computed<Case[]>(() => {
    const tab = this._activeTab();
    const dir = this._sortDir();
    const { search, bank, status, tag } = this._filters();

    let rows = MOCK_DATA.slice();

    if (tab === 'In Progress') rows = rows.filter((r) => IP_STATUSES.includes(r.status));
    if (tab === 'Nurture') rows = rows.filter((r) => NR_STATUSES.includes(r.status));
    if (search) rows = rows.filter((r) => r.clientName.toLowerCase().includes(search.toLowerCase()));
    if (bank) rows = rows.filter((r) => r.bankName === bank);
    if (status) rows = rows.filter((r) => r.status === status);
    if (tag) rows = rows.filter((r) => r.tags.includes(tag));

    return rows.sort((a, b) =>
      dir === 'desc'
        ? b.lastInteraction.getTime() - a.lastInteraction.getTime()
        : a.lastInteraction.getTime() - b.lastInteraction.getTime(),
    );
  });

  readonly allSelected = computed(
    () =>
      this.filtered().length > 0 &&
      this.filtered().every((r) => this._selectedIds().has(r.id)),
  );

  readonly someSelected = computed(() => this._selectedIds().size > 0);

  readonly indeterminate = computed(
    () =>
      this.someSelected() &&
      !this.allSelected() &&
      this.filtered().some((r) => this._selectedIds().has(r.id)),
  );

  readonly hasFilters = computed(() => {
    const { search, bank, status, tag } = this._filters();
    return !!(search || bank || status || tag);
  });

  setTab(tab: string): void {
    this._activeTab.set(tab);
    this._selectedIds.set(new Set());
  }

  updateFilters(patch: Partial<CaseFilters>): void {
    this._filters.update((f) => ({ ...f, ...patch }));
  }

  clearFilters(): void {
    this._filters.set({ search: '', bank: '', status: '', tag: '' });
  }

  toggleSort(): void {
    this._sortDir.update((d) => (d === 'desc' ? 'asc' : 'desc'));
  }

  toggleAll(): void {
    const current = new Set(this._selectedIds());
    if (this.allSelected()) {
      this.filtered().forEach((r) => current.delete(r.id));
    } else {
      this.filtered().forEach((r) => current.add(r.id));
    }
    this._selectedIds.set(current);
  }

  toggleRow(id: number): void {
    const current = new Set(this._selectedIds());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
    }
    this._selectedIds.set(current);
  }

  clearSelection(): void {
    this._selectedIds.set(new Set());
  }

  toggleDD(event: MouseEvent, name: string): void {
    event.stopPropagation();
    this._openDD.update((v) => (v === name ? null : name));
  }

  closeDD(): void {
    this._openDD.set(null);
  }

  tabCount(tab: string): number {
    if (tab === 'In Progress') return MOCK_DATA.filter((r) => IP_STATUSES.includes(r.status)).length;
    if (tab === 'Nurture') return MOCK_DATA.filter((r) => NR_STATUSES.includes(r.status)).length;
    return MOCK_DATA.length;
  }

  getStatus(status: string): StatusStyle {
    return STATUS_STYLES[status] ?? STATUS_STYLES['Nurturing'];
  }

  getTagColor(tag: string): TagColor {
    return TAG_COLOR_MAP[tag] ?? TAG_PALETTE[0];
  }
}
