<script setup>
import SidebarNav from './components/SidebarNav.vue';
</script>

<template>
  <div class="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
    <SidebarNav />

    <div class="min-w-0">
      <header class="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 sm:px-10">
        <p class="text-sm text-slate-500">Gateway control panel</p>
        <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          Local development
        </span>
      </header>

      <RouterView />
    </div>
  </div>
</template>
