import { defineConfig } from '@chakra-ui/react';

/**
 * Единая точка управления z-index слоями во всём приложении.
 *
 * Все компоненты Chakra (Modal/Dialog, Popover, Tooltip, Menu, Toast, Drawer)
 * ссылаются на эти семантические токены через свои рецепты — поэтому значения
 * нужно переопределять здесь один раз, а не в каждом компоненте.
 *
 * Порядок слоёв подобран так, чтобы каждый вышележащий тип перекрывал нижний:
 *   dropdown < sticky < banner < overlay < modal < popover < skipNav < toast < tooltip
 */
export const theme = defineConfig({
    theme: {
        tokens: {
            zIndex: {
                hide: { value: -1 },
                base: { value: 0 },
                docked: { value: 10 },
                dropdown: { value: 1000 },
                sticky: { value: 1100 },
                banner: { value: 1200 },
                overlay: { value: 1300 }, // полупрозрачный фон под модалкой/поповером
                modal: { value: 1400 }, // Dialog / Modal
                popover: { value: 1500 }, // Popover, Menu,HoverCard, выпадающие списки
                skipNav: { value: 1600 }, // кнопка "перейти к контенту"
                toast: { value: 1700 }, // уведомления Toaster
                tooltip: { value: 1800 }, // всплывающие подсказки — выше всего
                max: { value: 2147483647 },
            },
        },
    },
});
