<script lang="ts">
  import { gridListSwitcherState } from '@/lib/store/grid-list-switcher'
</script>

<div class={`flex w-full min-w-0 flex-col gap-6 max-sm:gap-4 ${$gridListSwitcherState === 'grid' ? 'view-grid' : 'view-list'}`}>
  <div class="segmented-control self-end" role="group" aria-label="文章显示方式">
    <button
      class="button button-quiet"
      type="button"
      aria-label="列表"
      aria-pressed={$gridListSwitcherState === 'list'}
      onclick={() => $gridListSwitcherState = 'list'}
    >列表</button>
    <button
      class="button button-quiet"
      type="button"
      aria-label="网格"
      aria-pressed={$gridListSwitcherState === 'grid'}
      onclick={() => $gridListSwitcherState = 'grid'}
    >网格</button>
  </div>
  <slot />
</div>
