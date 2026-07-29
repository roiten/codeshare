import { Dropdown } from '@/shared/components/Dropdown';
import { levelOptions, UserItem } from './UserItem';
import { useAccessDialog } from '../model/useAccessDialog';
import { Button } from '@chakra-ui/react';
import { Modal } from "@/shared/components/Modal";
import { AccessLevel } from "@/entities/access";
import styles from './AccessDialog.module.css';

type AccessDialogProps = {
    isOpen: boolean;
    onClose: () => void;
    repositoryId: number;
    repositoryName: string;
};

function AccessDialog({ isOpen, onClose, repositoryId, repositoryName }: AccessDialogProps) {
    const {
        users,
        isLoading,
        isAdding,
        error,
        addUser,
        changeLevel,
        searchQuery,
        setSearchQuery,
        searchResults,
        isSearching,
        handleSearch,
        selectedLevel,
        setSelectedLevel,
    } = useAccessDialog({ repositoryId });

    const searchOptions = searchResults.map((user) => ({
        title: user.email,
        value: String(user.id),
    }));

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Repository Access"
            description={`Manage access to ${repositoryName}`}
            size="lg"
            footer={
                <Button variant="ghost" onClick={onClose}>
                    Close
                </Button>
            }
        >
            {isLoading && <p className={styles.message}>Loading access settings...</p>}

            {error && <p className={styles.error}>{error}</p>}

            {!isLoading && !error && (
                <>
                    <section className={styles.section}>
                        <h4 className={styles.sectionTitle}>
                            Users with access ({users.length})
                        </h4>

                        {users.length === 0 ? (
                            <p className={styles.emptyUsers}>No users have access yet</p>
                        ) : (
                            <div className={styles.users}>
                                {users.map(({ userId, email, accessLevel }) => (
                                    <UserItem
                                        key={userId}
                                        user={{ id: userId, email }}
                                        accessLevel={accessLevel}
                                        onRemove={() => console.log("removeUser", userId)}
                                        onChangeLevel={(level) => changeLevel(userId, level)}
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    <section className={styles.section}>
                        <h4 className={styles.sectionTitle}>Add user</h4>

                        <div className={styles.addForm}>
                            <div className={styles.searchField}>
                                <Dropdown
                                    title=""
                                    options={searchOptions}
                                    value={searchQuery}
                                    onChange={(value) => setSearchQuery(value)}
                                    searchable
                                    placeholder="Search by email..."
                                    loading={isSearching}
                                    onSearch={handleSearch}
                                    debounceDelay={300}
                                    minSearchLength={2}
                                    noResultsMessage="No users found"
                                />
                            </div>

                            <div className={styles.levelField}>
                                <Dropdown
                                    title=""
                                    options={levelOptions}
                                    value={selectedLevel}
                                    onChange={(value) => setSelectedLevel(value as AccessLevel)}
                                />
                            </div>

                            <button
                                className={styles.addButton}
                                onClick={addUser}
                                disabled={!searchQuery.trim() || isAdding}
                            >
                                {isAdding ? 'Adding...' : 'Add'}
                            </button>
                        </div>

                        {searchQuery && searchResults.length === 0 && !isSearching && (
                            <p className={styles.hint}>No user found with this email</p>
                        )}
                    </section>
                </>
            )}
        </Modal>
    );
}

export { AccessDialog };
