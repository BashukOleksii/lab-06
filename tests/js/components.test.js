import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import BikeRackRow
    from '../../resources/js/components/bike-racks/BikeRackRow.vue';

import BikeRackForm
    from '../../resources/js/components/bike-racks/BikeRackForm.vue';

import NoteForm
    from '../../resources/js/components/notes/NoteForm.vue';

import {
    districts,
    makeRack,
    makeNote,
} from './fixtures';

describe('BikeRackRow', () => {
    it('відображає парковку та генерує select з її ID', async () => {
        const rack = makeRack();

        const wrapper = mount(BikeRackRow, {
            props: {
                rack,
            },
        });

        expect(wrapper.text()).toContain(rack.title);

        expect(wrapper.text()).toContain('Центральний квартал');

        expect(wrapper.text()).toContain('15.01.2027');

        expect(wrapper.text()).toContain('Чернетка');

        await wrapper.get('button').trigger('click');

        expect(wrapper.emitted('select')).toEqual([
            [rack.id],
        ]);
    });
});

describe('BikeRackForm', () => {
    it('відображає initial та передає лише поля форми', async () => {
        const initial = makeRack();

        const wrapper = mount(BikeRackForm, {
            props: {
                initial,
                districts,
            },
        });

        expect(wrapper.get('#title').element.value)
            .toBe(initial.title);

        expect(wrapper.get('#district_id').element.value)
            .toBe('1');

        expect(wrapper.get('#slot_count').element.value)
            .toBe('15');

        await wrapper.get('#title')
            .setValue('Оновлена парковка');

        await wrapper.get('#slot_count')
            .setValue('20');

        await wrapper.get('form').trigger('submit');

        expect(wrapper.emitted('submit')[0][0])
            .toEqual({
                district_id: 1,

                title: 'Оновлена парковка',

                description: 'Тестовий опис',

                slot_count: 20,

                scheduled_opening_on: '2027-01-15',
            });

        expect(initial.title)
            .toBe('Велопарковка біля школи');

        expect(initial.slot_count).toBe(15);
    });

    it('показує помилку 422 та зберігає введені поля', async () => {
        const wrapper = mount(BikeRackForm, {
            props: {
                initial: makeRack(),
                districts,
            },
        });

        await wrapper.get('#title').setValue('');

        await wrapper.get('#description')
            .setValue('Новий опис користувача');

        await wrapper.setProps({
            errors: {
                title: [
                    'Назва є обов’язковою.',
                ],
            },
        });

        expect(wrapper.get('#title-errors').text())
            .toContain('Назва є обов’язковою.');

        expect(wrapper.get('#title').classes())
            .toContain('is-invalid');

        expect(wrapper.get('#title').element.value)
            .toBe('');

        expect(wrapper.get('#description').element.value)
            .toBe('Новий опис користувача');

        expect(wrapper.get('#title')
            .attributes('aria-describedby'))
            .toBe('title-errors');
    });

    it('блокує submit під час submitting', async () => {
        const wrapper = mount(BikeRackForm, {
            props: {
                initial: makeRack(),
                districts,
                submitting: true,
            },
        });

        expect(wrapper.get('fieldset').element.disabled)
            .toBe(true);

        await wrapper.get('form').trigger('submit');

        expect(wrapper.emitted('submit'))
            .toBeUndefined();

        await wrapper.setProps({
            submitting: false,

            errors: {
                title: [
                    'Назва є обов’язковою.',
                ],
            },
        });

        expect(wrapper.get('fieldset').element.disabled)
            .toBe(false);

        await wrapper.get('#title')
            .setValue('Виправлена назва');

        await wrapper.get('form').trigger('submit');

        expect(wrapper.emitted('submit'))
            .toHaveLength(1);
    });
});

describe('NoteForm', () => {
    it('передає title/body та показує помилку body', async () => {
        const initial = makeNote();

        const wrapper = mount(NoteForm, {
            props: {
                initial,
            },
        });

        await wrapper.get('#title')
            .setValue('Нова назва примітки');

        await wrapper.get('#body')
            .setValue('');

        await wrapper.get('form').trigger('submit');

        expect(wrapper.emitted('submit')[0][0])
            .toEqual({
                title: 'Нова назва примітки',
                body: '',
            });

        await wrapper.setProps({
            errors: {
                body: [
                    'Текст примітки є обов’язковим.',
                ],
            },
        });

        expect(wrapper.get('#body-errors').text())
            .toContain('Текст примітки є обов’язковим.');

        expect(wrapper.get('#body').classes())
            .toContain('is-invalid');

        expect(wrapper.get('#title').element.value)
            .toBe('Нова назва примітки');

        expect(wrapper.get('#body').element.value)
            .toBe('');

        expect(initial.title)
            .toBe('Перевірка обладнання');
    });
});