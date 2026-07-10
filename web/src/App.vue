<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import {
  ArrowRight,
  Check,
  GitPullRequest,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UploadCloud,
  UserPlus,
} from '@lucide/vue';
import { api } from './api';

const user = ref(null);
const authMode = ref('login');
const activeRepoId = ref(null);
const repositories = ref([]);
const patches = ref([]);
const loading = reactive({
  bootstrap: true,
  auth: false,
  repos: false,
  import: false,
  patches: false,
  profile: false,
});
const authForm = reactive({ email: '', password: '' });
const importForm = reactive({ url: 'https://nest.pijul.com/roiten/codeshare-mvp0' });
const profileForm = reactive({
  newEmail: '',
  oldPassword: '',
  newPassword: '',
  lookupEmail: '',
});
const notice = ref('');
const error = ref('');
const userLookup = ref(null);

const isAuthenticated = computed(() => Boolean(user.value && api.getToken()));
const activeRepository = computed(() =>
  repositories.value.find((repository) => repository.id === activeRepoId.value) || null,
);

function setError(message) {
  error.value = message || 'Что-то пошло не так';
  notice.value = '';
}

function setNotice(message) {
  notice.value = message;
  error.value = '';
}

function saveAuthSession(response) {
  const token = response.accessToken || response.token;
  if (token) {
    api.setToken(token);
  }
  user.value = response.id && response.email ? { id: response.id, email: response.email } : user.value;
  return token;
}

async function bootstrap() {
  loading.bootstrap = true;
  try {
    if (api.getToken()) {
      user.value = await api.me();
      profileForm.newEmail = user.value.email;
      await loadRepositories();
    }
  } catch (err) {
    api.setToken(null);
    user.value = null;
  } finally {
    loading.bootstrap = false;
  }
}

async function submitAuth() {
  loading.auth = true;
  try {
    const response =
      authMode.value === 'login'
        ? await api.login(authForm)
        : await api.register(authForm);
    const token = saveAuthSession(response);

    if (!user.value || !user.value.email) {
      user.value = await api.me();
    }

    profileForm.newEmail = user.value.email;
    await loadRepositories();
    setNotice(token ? 'Вы вошли в систему.' : 'Аккаунт создан. Войдите с новым паролем.');
  } catch (err) {
    setError(err.message);
  } finally {
    loading.auth = false;
  }
}

function logout() {
  api.setToken(null);
  user.value = null;
  repositories.value = [];
  patches.value = [];
  activeRepoId.value = null;
  setNotice('Сессия завершена.');
}

async function loadRepositories() {
  loading.repos = true;
  try {
    repositories.value = await api.repositories();
    if (!activeRepoId.value && repositories.value.length > 0) {
      await selectRepository(repositories.value[0].id);
    }
  } catch (err) {
    setError(err.message);
  } finally {
    loading.repos = false;
  }
}

async function importRepository() {
  loading.import = true;
  try {
    const repository = await api.importRepository(importForm.url);
    setNotice('Репозиторий импортирован.');
    await loadRepositories();
    await selectRepository(repository.id);
  } catch (err) {
    setError(err.message);
  } finally {
    loading.import = false;
  }
}

async function selectRepository(repositoryId) {
  activeRepoId.value = repositoryId;
  loading.patches = true;
  try {
    patches.value = await api.patches(repositoryId);
  } catch (err) {
    patches.value = [];
    setError(err.message);
  } finally {
    loading.patches = false;
  }
}

async function updateEmail() {
  loading.profile = true;
  try {
    user.value = await api.updateEmail(profileForm.newEmail);
    setNotice('Email обновлен.');
  } catch (err) {
    setError(err.message);
  } finally {
    loading.profile = false;
  }
}

async function updatePassword() {
  loading.profile = true;
  try {
    await api.updatePassword(profileForm.oldPassword, profileForm.newPassword);
    profileForm.oldPassword = '';
    profileForm.newPassword = '';
    setNotice('Пароль обновлен.');
  } catch (err) {
    setError(err.message);
  } finally {
    loading.profile = false;
  }
}

async function findUser() {
  loading.profile = true;
  try {
    userLookup.value = await api.findUserByEmail(profileForm.lookupEmail);
    setNotice('Пользователь найден.');
  } catch (err) {
    userLookup.value = null;
    setError(err.message);
  } finally {
    loading.profile = false;
  }
}

async function deleteAccount() {
  const confirmed = window.confirm('Удалить текущий аккаунт? Это действие нельзя отменить.');
  if (!confirmed) return;

  loading.profile = true;
  try {
    await api.deleteUser();
    logout();
    setNotice('Аккаунт удален.');
  } catch (err) {
    setError(err.message);
  } finally {
    loading.profile = false;
  }
}

function formatDate(timestamp) {
  if (!timestamp) return 'Без даты';
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(timestamp));
}

function shortHash(hash) {
  return hash ? `${hash.slice(0, 12)}...${hash.slice(-6)}` : 'Без хеша';
}

onMounted(bootstrap);
</script>

<template>
  <main class="app-shell">
    <section v-if="loading.bootstrap" class="center-state">
      <RefreshCw class="spin" :size="28" />
      <span>Проверяем сессию</span>
    </section>

    <template v-else>
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">CS</div>
          <div>
            <strong>Codeshare</strong>
            <span>Pijul code review</span>
          </div>
        </div>

        <div v-if="isAuthenticated" class="session">
          <Shield :size="18" />
          <div>
            <strong>{{ user.email }}</strong>
            <span>ID {{ user.id }}</span>
          </div>
        </div>

        <button v-if="isAuthenticated" class="ghost-button" type="button" @click="logout">
          <LogOut :size="18" />
          Выйти
        </button>
      </aside>

      <section v-if="!isAuthenticated" class="auth-panel">
        <div class="auth-copy">
          <p class="eyebrow">Вход в систему ревью</p>
          <h1>Рабочее место для патчей Pijul</h1>
          <p>
            Авторизуйтесь, импортируйте репозиторий с Nest и просматривайте цепочку патчей
            канала main.
          </p>
        </div>

        <form class="panel auth-card" @submit.prevent="submitAuth">
          <div class="segmented">
            <button
              type="button"
              :class="{ active: authMode === 'login' }"
              @click="authMode = 'login'"
            >
              <LogIn :size="17" />
              Вход
            </button>
            <button
              type="button"
              :class="{ active: authMode === 'register' }"
              @click="authMode = 'register'"
            >
              <UserPlus :size="17" />
              Регистрация
            </button>
          </div>

          <label>
            Email
            <input v-model.trim="authForm.email" type="email" autocomplete="email" required />
          </label>

          <label>
            Пароль
            <input
              v-model="authForm.password"
              type="password"
              autocomplete="current-password"
              minlength="3"
              required
            />
          </label>

          <button class="primary-button" type="submit" :disabled="loading.auth">
            <ArrowRight :size="18" />
            {{ loading.auth ? 'Отправляем' : authMode === 'login' ? 'Войти' : 'Создать аккаунт' }}
          </button>
        </form>
      </section>

      <section v-else class="workspace">
        <header class="workspace-header">
          <div>
            <p class="eyebrow">Обзор</p>
            <h1>Репозитории и патчи</h1>
          </div>
          <button class="ghost-button" type="button" @click="loadRepositories">
            <RefreshCw :size="18" />
            Обновить
          </button>
        </header>

        <div v-if="notice" class="notice success">
          <Check :size="18" />
          {{ notice }}
        </div>
        <div v-if="error" class="notice error">
          {{ error }}
        </div>

        <div class="content-grid">
          <section class="panel import-panel">
            <h2>Импорт репозитория</h2>
            <form @submit.prevent="importRepository">
              <label>
                URL Pijul Nest
                <input
                  v-model.trim="importForm.url"
                  type="url"
                  placeholder="https://nest.pijul.com/owner/repository"
                  required
                />
              </label>
              <button class="primary-button" type="submit" :disabled="loading.import">
                <UploadCloud :size="18" />
                {{ loading.import ? 'Импортируем' : 'Импортировать' }}
              </button>
            </form>
          </section>

          <section class="panel repositories-panel">
            <div class="panel-title">
              <h2>Репозитории</h2>
              <span>{{ repositories.length }}</span>
            </div>

            <div v-if="loading.repos" class="muted-row">Загружаем список...</div>
            <button
              v-for="repository in repositories"
              :key="repository.id"
              class="repo-row"
              :class="{ active: repository.id === activeRepoId }"
              type="button"
              @click="selectRepository(repository.id)"
            >
              <GitPullRequest :size="18" />
              <span>
                <strong>{{ repository.url }}</strong>
                <small>cache: {{ repository.cacheName }}</small>
              </span>
            </button>
            <div v-if="!loading.repos && repositories.length === 0" class="muted-row">
              Импортированных репозиториев пока нет.
            </div>
          </section>

          <section class="panel patches-panel">
            <div class="panel-title">
              <div>
                <h2>Патчи main</h2>
                <p v-if="activeRepository">{{ activeRepository.url }}</p>
              </div>
              <span>{{ patches.length }}</span>
            </div>

            <div v-if="loading.patches" class="muted-row">Загружаем патчи...</div>
            <article v-for="patch in patches" :key="patch.hash" class="patch-row">
              <div class="patch-meta">
                <code>{{ shortHash(patch.hash) }}</code>
                <time>{{ formatDate(patch.timestamp) }}</time>
              </div>
              <h3>{{ patch.message || 'Без сообщения' }}</h3>
              <p>{{ patch.authors?.length ? patch.authors.join(', ') : 'Авторы не указаны' }}</p>
            </article>
            <div v-if="!loading.patches && patches.length === 0" class="muted-row">
              Выберите репозиторий, чтобы посмотреть патчи.
            </div>
          </section>

          <section class="panel profile-panel">
            <h2>Профиль</h2>
            <form @submit.prevent="updateEmail">
              <label>
                Новый email
                <input v-model.trim="profileForm.newEmail" type="email" required />
              </label>
              <button class="secondary-button" type="submit" :disabled="loading.profile">
                <Mail :size="18" />
                Обновить email
              </button>
            </form>

            <form @submit.prevent="updatePassword">
              <label>
                Старый пароль
                <input v-model="profileForm.oldPassword" type="password" required />
              </label>
              <label>
                Новый пароль
                <input v-model="profileForm.newPassword" type="password" minlength="3" required />
              </label>
              <button class="secondary-button" type="submit" :disabled="loading.profile">
                <KeyRound :size="18" />
                Обновить пароль
              </button>
            </form>

            <form @submit.prevent="findUser">
              <label>
                Найти пользователя
                <input v-model.trim="profileForm.lookupEmail" type="email" required />
              </label>
              <button class="secondary-button" type="submit" :disabled="loading.profile">
                <Search :size="18" />
                Найти
              </button>
            </form>

            <div v-if="userLookup" class="lookup-result">
              {{ userLookup.email }} · ID {{ userLookup.id }}
            </div>

            <button class="danger-button" type="button" :disabled="loading.profile" @click="deleteAccount">
              <Trash2 :size="18" />
              Удалить аккаунт
            </button>
          </section>
        </div>
      </section>
    </template>
  </main>
</template>
