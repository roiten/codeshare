import { User } from '@/entities/user';
import { Dropdown } from '@/shared/components/Dropdown';
import { AccessLevel } from "@/entities/access";
import styles from './UserItem.module.css';

type UserItemProps = {
    user: User;
    accessLevel: AccessLevel;
    onRemove: () => void;
    onChangeLevel: (level: AccessLevel) => void;
};

const levelOptions = [
    { title: 'Read', value: 'reader' },
    { title: 'Modifier', value: 'modifier' },
    { title: 'Admin', value: 'owner' },
];

function UserItem({ user, accessLevel, onRemove, onChangeLevel }: UserItemProps) {
    return (
        <div className={styles.user}>
            <div className={styles.info}>
                <span className={styles.email}>{user.email}</span>
                <span className={styles.level}>{accessLevel}</span>
            </div>

            <div className={styles.actions}>
                <Dropdown
                    title=""
                    options={levelOptions}
                    value={accessLevel}
                    onChange={(value) => onChangeLevel(value as AccessLevel)}
                />
                <button
                    className={styles.remove}
                    aria-label="Remove access"
                    onClick={onRemove}
                >
                    ✕
                </button>
            </div>
        </div>
    );
}

export { UserItem, levelOptions };
