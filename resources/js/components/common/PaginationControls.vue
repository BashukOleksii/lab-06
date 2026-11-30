<script setup>
import { computed } from 'vue';

const props = defineProps({
    currentPage: {
        type: Number,
        required: true,
    },

    lastPage: {
        type: Number,
        required: true,
    },

    total: {
        type: Number,
        required: true,
    },

    disabled: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['change']);

const pages = computed(() => {
    const start = Math.max(
        1,
        props.currentPage - 2,
    );

    const end = Math.min(
        props.lastPage,
        props.currentPage + 2,
    );

    return Array.from(
        { length: Math.max(0, end - start + 1) },

        (_, index) => start + index,
    );
});

function change(page) {
    if (
        props.disabled
        || page < 1
        || page > props.lastPage
        || page === props.currentPage
    ) {
        return;
    }

    emit('change', page);
}
</script>

<template>
    <nav
        v-if="total > 0 && lastPage > 1"
        aria-label="Пагінація"
    >
        <ul class="pagination flex-wrap">
            <li
                class="page-item"
                :class="{
                    disabled: disabled || currentPage === 1,
                }"
            >
                <button
                    type="button"
                    class="page-link"
                    :disabled="disabled || currentPage === 1"
                    @click="change(currentPage - 1)"
                >
                    Назад
                </button>
            </li>

            <li
                v-for="page in pages"
                :key="page"
                class="page-item"
                :class="{
                    active: page === currentPage,
                }"
            >
                <button
                    type="button"
                    class="page-link"
                    :disabled="disabled || page === currentPage"
                    :aria-current="
                        page === currentPage
                            ? 'page'
                            : undefined
                    "
                    @click="change(page)"
                >
                    {{ page }}
                </button>
            </li>

            <li
                class="page-item"
                :class="{
                    disabled: disabled || currentPage === lastPage,
                }"
            >
                <button
                    type="button"
                    class="page-link"
                    :disabled="
                        disabled || currentPage === lastPage
                    "
                    @click="change(currentPage + 1)"
                >
                    Далі
                </button>
            </li>
        </ul>

        <p class="small text-body-secondary">
            Сторінка {{ currentPage }} із {{ lastPage }}
        </p>
    </nav>
</template>