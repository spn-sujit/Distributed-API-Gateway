<script setup>
const services = [
  { name: 'Management Service', port: '5000', purpose: 'Project configuration' },
  { name: 'API Gateway', port: '4100', purpose: 'Gateway request entry' },
  { name: 'Demo Backend 1', port: '5001', purpose: 'Registered API target' },
  { name: 'Demo Backend 2', port: '5003', purpose: 'Registered API target' },
];
</script>

<template>
  <main class="mx-auto max-w-6xl px-6 py-10 sm:px-10 sm:py-14">
    <section>
      <p class="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">Distributed API Gateway</p>
      <h1 class="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Dashboard</h1>
      <p class="mt-3 max-w-2xl leading-7 text-slate-600">
        Your project control panel is ready for the first management features.
      </p>
    </section>

    <section aria-labelledby="services-title" class="mt-10">
      <div class="mb-4">
        <h2 id="services-title" class="text-lg font-semibold text-slate-950">Local services</h2>
        <p class="mt-1 text-sm text-slate-600">Development endpoints for the current setup.</p>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <article
          v-for="service in services"
          :key="service.name"
          class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div class="flex items-start justify-between gap-4">
            <div>
              <h3 class="font-medium text-slate-950">{{ service.name }}</h3>
              <p class="mt-1 text-sm text-slate-600">{{ service.purpose }}</p>
            </div>
            <code class="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">:{{ service.port }}</code>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>
