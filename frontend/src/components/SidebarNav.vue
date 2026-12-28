<template>
  <aside class="border-b border-slate-200 bg-white px-5 py-5 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-4 lg:py-7">
    <RouterLink to="/" class="flex items-center gap-3 px-2">
      <span class="grid size-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white">R</span>
      <span>
        <span class="block text-sm font-semibold tracking-tight text-slate-950">Relayboard</span>
        <span class="block text-xs text-slate-500">API gateway</span>
      </span>
    </RouterLink>

    <nav aria-label="Main navigation" class="mt-8 flex gap-2 lg:flex-col">
      <RouterLink
        to="/"
        class="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
        exact-active-class="!bg-indigo-50 !text-indigo-700"
      >Dashboard</RouterLink>
      <RouterLink
        to="/projects"
        class="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
        active-class="!bg-indigo-50 !text-indigo-700"
      >Projects</RouterLink>
    </nav>

    <p class="mt-8 hidden px-3 text-xs leading-5 text-slate-400 lg:block">
      Project setup and gateway operations will appear here as they are implemented.
    </p>
  </aside>
</template>
