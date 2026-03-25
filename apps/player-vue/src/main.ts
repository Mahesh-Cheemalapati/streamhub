import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { StreamHubUiPlugin } from '@streamhub/ui-vue';
import { bootstrapApp } from '@streamhub/store';
import App from './App.vue';
import PlayerView from './views/PlayerView.vue';
import '@streamhub/ui-tokens/src/index.css';
import './styles/player.css';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/player/dark-orbit' },
    { path: '/player/:slug', component: PlayerView },
  ],
});

// Bootstrap shared store for standalone mode
bootstrapApp().catch(console.error);

const app = createApp(App);
app.use(router);
app.use(StreamHubUiPlugin);
app.mount('#app');
