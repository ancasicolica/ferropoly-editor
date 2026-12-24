/**
 * The editor app
 * Christian Kuster, CH-8342 Wernetshausen, christian@kusti.ch
 * Created: 24.12.2024
 *
 **/
import createWebApp from '../../common/lib/appFactory';
import EditorRoot from './components/EditorRoot.vue';
import {plugin as Slicksort} from 'vue-slicksort';

createWebApp({
  routes:     [
    {path: '/', name: 'root', component: () => import('./components/PanelBasic.vue')},
    {path: '/basic', name: 'basic', component: () => import('./components/PanelBasic.vue')},
    {path: '/chance', name: 'chance', component: () => import('./components/PanelChance.vue')},
    {path: '/create', name: 'create', component: () => import('./components/PanelCreate.vue')},
    {path: '/houses', name: 'houses', component: () => import('./components/PanelHouses.vue')},
    {path: '/pricelist', name: 'pricelist', component: () => import('./components/PanelPricelist.vue')},
    {path: '/properties', name: 'properties', component: () => import('./components/PanelProperties.vue')},
    {path: '/rent', name: 'rent', component: () => import('./components/PanelRent.vue')},
    {path: '/sorting', name: 'sorting', component: () => import('./components/PanelSorting.vue')},
  ],
  components: [
    {name: 'editor-root', component: EditorRoot},
  ],
  plugins:    [
    Slicksort
  ],
  appMount:   '#editor-app',
})

