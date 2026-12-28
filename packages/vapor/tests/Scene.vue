<script setup lang="ts">
// Compiled once on the Vue parts and once on the Vapor parts: see parity.test.ts.
import { ref } from "vue";

import { Button, LinkButton } from "#parts/button";
import { FormField, Input, InputGroup } from "#parts/field";
import { Dialog } from "#parts/overlay";

const name = ref("Ada");
const error = ref<string>();
const isOpen = ref(false);
const isHeld = ref(true);

function record(what: unknown) {
  window.seen.push(what);
}

function save() {
  record("saved");
  return new Promise((finish) =>
    addEventListener("finish", finish, { once: true }),
  );
}
</script>

<template>
  <form @submit.prevent="record('sent')">
    <FormField
      label="Name"
      description="As on the poster"
      name="name"
      :error="error"
    >
      <Input v-model="name" required />
    </FormField>
    <FormField
      label="Email"
      name="email"
      :messages="{
        valueMissing: 'Write an email',
        typeMismatch: 'That is no email',
      }"
    >
      <InputGroup>
        <span>to</span>
        <Input type="email" required placeholder="you@example.com" />
      </InputGroup>
    </FormField>
    <FormField label="Locked" disabled><Input model-value="fixed" /></FormField>
    <Button type="submit" variant="primary" size="sm">Send</Button>
  </form>
  <output>{{ name }}</output>

  <Button class="save" @click="save">Save</Button>
  <Button disabled @click="record('pressed')">Off</Button>
  <Button disabled focusable-when-disabled @click="record('pressed')"
    >Resting</Button
  >
  <Button variant="danger" @click="error = 'Taken'">Refuse</Button>
  <LinkButton href="/film" variant="ghost">Film</LinkButton>
  <LinkButton>Nowhere</LinkButton>

  <Button @click="isOpen = true">Open</Button>
  <Dialog
    v-model:open="isOpen"
    title="Edit the film"
    description="Its name only"
  >
    <input aria-label="Film" />
    <template #actions><Button @click="isOpen = false">Done</Button></template>
  </Dialog>
  <Dialog
    :open="isHeld"
    title="Held"
    :modal="false"
    @update:open="record(['asked', $event])"
  >
    <Button @click="isHeld = false">Let go</Button>
  </Dialog>
</template>
