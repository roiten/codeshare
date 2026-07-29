// shared/components/Modal/Modal.tsx
// Переиспользуемый модальный компонент для всего приложения.
// Построен на Dialog (Chakra v3) + Portal, z-index берётся из темы
// (токен zIndex.popover), поэтому здесь никаких хардкод-слоёв.
import {
    DialogRoot,
    DialogBackdrop,
    DialogPositioner,
    DialogContent,
    DialogHeader,
    DialogBody,
    DialogFooter,
    DialogTitle,
    DialogDescription,
    DialogCloseTrigger,
    Portal,
    type DialogRootProps,
} from '@chakra-ui/react';
import type {ReactNode} from 'react';

type ModalSize = NonNullable<DialogRootProps['size']>;

type ModalProps = {
    /** Управление видимостью */
    isOpen: boolean;
    /** Колбэк закрытия (Esc, клик по фону, крестику) */
    onClose: () => void;
    /** Заголовок (опционально) */
    title?: ReactNode;
    /** Подзаголовок под заголовком (опционально) */
    description?: ReactNode;
    /** Основной контент */
    children: ReactNode;
    /** Размер Dialog: xs | sm | md | lg | xl | cover | full */
    size?: ModalSize;
    /** Контент футера (кнопки и т.п.) (опционально) */
    footer?: ReactNode;
};

function Modal({
                   isOpen,
                   onClose,
                   title,
                   description,
                   children,
                   size = 'md',
                   footer,
               }: ModalProps) {
    return (
        <DialogRoot
            open={isOpen}
            onOpenChange={({open}) => !open && onClose()}
            size={size}
            motionPreset="slide-in-bottom"
            // перекрытие скролла страницы под модалкой
            scrollBehavior="inside"
        >
            {/* Рендерим в конец <body>, чтобы быть поверх любого контента
                независимо от того, где в дереве вызван Modal */}
            <Portal>
                {/* Затемнённый фон. Без него модалка «висит» без overlay.
                    z-index берётся из темы (zIndex.overlay). */}
                <DialogBackdrop/>
                {/* Фикс-позиционирование по центру вьюпорта.
                    z-index из темы (zIndex.popover) — выше overlay. */}
                <DialogPositioner>
                    <DialogContent>
                        <DialogHeader>
                            {title && <DialogTitle>{title}</DialogTitle>}
                            {description && (
                                <DialogDescription>{description}</DialogDescription>
                            )}
                            <DialogCloseTrigger/>
                        </DialogHeader>

                        <DialogBody>
                            {children}
                        </DialogBody>

                        {footer && (
                            <DialogFooter>
                                {footer}
                            </DialogFooter>
                        )}
                    </DialogContent>
                </DialogPositioner>
            </Portal>
        </DialogRoot>
    );
}

export {Modal};
