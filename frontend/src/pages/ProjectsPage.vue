<template>
  <main class="mx-auto max-w-6xl px-6 py-10 sm:px-10 sm:py-14">
    <section class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">Workspace</p>
        <h1 class="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Projects</h1>
        <p class="mt-3 max-w-2xl leading-7 text-slate-600">
          Registered gateway projects will be listed here once the Management API is connected.
        </p>
      </div>
      <button
        type="button"
        disabled
        title="Project creation will be added in a later task"
        class="cursor-not-allowed rounded-lg bg-indigo-300 px-4 py-2.5 text-sm font-semibold text-white"
      >Create project</button>
    </section>

    <section class="mt-10 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <h2 class="font-medium text-slate-900">No projects yet</h2>
      <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        Project creation will be enabled after the Management Service and Clerk integration are implemented.
      </p>
    </section>
  </main>
</template>
