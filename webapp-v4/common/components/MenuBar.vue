<!---
  A Generic menu bar using PrimeVue Menu elements
  Christian Kuster, CH-8342 Wernetshausen, christian@kusti.ch
  Created: 19.05.2024

  To display a badge, add a badge configuration to a top-level item in the
  elements prop. Submenu items do not display badges.

    import {ref} from 'vue';

    const unreadCount = ref(0);
    const elements = [
      {label: 'Messages', route: 'messages', badge: {value: unreadCount, severity: 'info'}}
    ];

  Bind the array with :elements="elements". Pass a ref or computed ref directly
  (without .value), or use a getter such as () => store.unreadCount, to keep the
  badge up to date. A fixed value also works. Omit severity for the PrimeVue default.
-->
<template>
  <prime-menubar :model="elements" exact="false">
    <template #start>
      <div class="flex flex-row flex-wrap start">
        <div class="flex justify-content-center content-center">
          <img class="start-logo" alt="Ferropoly Logo" v-if="favicon" :src="favicon" @click="goToRoot"/>
        </div>
        <div class="content-center">
          <div class="start-title" @click="goToRoot">{{ title }}</div>
        </div>
      </div>
    </template>

    <template #item="{ item, props, root, hasSubmenu }">
      <router-link class="no-underline menu-item" v-if="item.route" v-slot="{ href, navigate }" :to="{name: item.route}"
                   :id="item.key">
        <a class="v-ripple" :href="href" v-bind="props.action" @click="navigate">
          <span :class="item.icon"></span>
          <prime-overlay-badge v-if="root && item.badge" :value="getBadgeValue(item.badge.value)"
                               :severity="item.badge.severity">
            <span>{{ item.label }}</span>
          </prime-overlay-badge>
          <span v-else>{{ item.label }}</span>
        </a>
      </router-link>
      <a class="v-ripple flex content-center menu-item" v-else :href="item.url" v-bind="props.action"
         :id="item.key" @click="onItem(item)">
        <span :class="item.icon"></span>
        <prime-overlay-badge v-if="root && item.badge" :value="getBadgeValue(item.badge.value)"
                             :severity="item.badge.severity">
          <span>{{ item.label }}</span>
        </prime-overlay-badge>
        <span v-else>{{ item.label }}</span>
        <span class="ml-auto border-1 surface-border border-round surface-100 text-xs p-1"
              v-if="item.shortcut">{{ item.shortcut }}</span>
        <i v-if="hasSubmenu"
           :class="['pi pi-angle-down text-primary', { 'pi-angle-down ml-2': root, 'pi-angle-right ml-auto': !root }]"></i>
      </a>
    </template>

    <template #end>
      <div class="flex content-center">
        <div class="" v-if="showOnlineStatus &amp;&amp; online">
          <i class="pi pi-cloud online" style="font-size:  2rem" v-tooltip.left="'Online Status OK!'">
          </i>
        </div>
        <div class="ml-2" v-if="showOnlineStatus &amp;&amp; !online">
          <i class="pi pi-times-circle offline" style="font-size:  1.8rem"
             v-tooltip.left="'Keine Verbindung zum Server!'"></i>
        </div>
        <div class="ml-2 content-center" v-if="helpUrl">
          <a class="help-button" v-if="!helpText" :href="helpUrl" target="_blank">
            <i class="pi pi-question-circle" style="font-size:  1.6rem"></i>
          </a>
          <a class="no-underline" v-if="helpText" :href="helpUrl">{{ helpText }}
          </a>
        </div>
        <div class="ml-2" v-if="showUserBox">
          <prime-button type="button" severity="secondary" size="small" rounded="rounded" icon="pi pi-user"
                        @click="toggle" aria-haspopup="true" aria-controls="overlay_menu"></prime-button>
          <tiered-menu id="overlay_menu" ref="menu" :model="menuUser" :popup="true"></tiered-menu>
        </div>
      </div>
    </template>
  </prime-menubar>

</template>
<script>
import PrimeMenubar from 'primevue/menubar';
import PrimeButton from 'primevue/button';
import PrimeOverlayBadge from 'primevue/overlaybadge';
import TieredMenu from 'primevue/tieredmenu';
import {toValue} from 'vue';

export default {
  name:       'MenuBar',
  components: {PrimeMenubar, PrimeButton, PrimeOverlayBadge, TieredMenu},
  filters:    {},
  mixins:     [],
  model:      {},
  props:      {
    favicon:          {
      // Fav-Icon displayed in the menu bar
      type:    String,
      default: function () {
        return '/favicon/apple-touch-icon-180x180.png';
      }
    },
    title:            {
      // Title of the menu bar which is the name of the app
      type:    String,
      default: function () {
        return 'Ferropoly';
      }
    },
    elements:         {
      // Elements of the menu bar. Top-level items can define badge: {value: refOrGetter, severity?: PrimeVue severity}.
      type:    Array,
      default: function () {
        return [];
      }
    },
    elementsRight:    {
      // Elements of the menu bar on the right side
      type:    Array,
      default: function () {
        return [];
      }
    },
    helpUrl:          {
      // URL to help, shows (?)
      type:    String,
      default: function () {
        return undefined;
      }
    },
    helpText:         {
      // Text to be shown instead of (?)
      type:    String,
      default: function () {
        return undefined;
      }
    },
    showUserBox:      {
      // show logout box / about user
      type:    Boolean,
      default: false
    },
    showOnlineStatus: {
      // show cloud symbol
      type:    Boolean,
      default: false
    },
    online:           {
      // Status of the connection if online
      type:    Boolean,
      default: false
    }
  },
  data:       function () {
    return {
      menuItems:     [],
      menuUser:      [
        {label: 'Mein Account', command: this.onMyAccount},
        {label: 'Abmelden', command: this.onLogout}
      ],
      activeElement: null,
    }
  },
  computed:   {},
  created:    function () {
  },
  methods:    {
    /**
     * Resolves a badge value from a plain value, ref or getter.
     *
     * @param {*} value The badge value to resolve
     * @returns {*} The resolved badge value
     */
    getBadgeValue(value) {
      return toValue(value);
    },
    /**
     * Redirects the user to the logout page.
     *
     * @returns {void}
     */
    onLogout() {
      window.location.href = '/logout';
    },
    onMyAccount() {
      window.location.href = '/account';
    },
    goToRoot() {
      window.location.href = '/';
    },
    toggle(event) {
      this.$refs.menu.toggle(event);
    },
    onItem(item) {
      console.log('item', item);
      this.$emit('item-selected', item.key);
    }
  }
}

</script>


<style scoped lang="scss">
.menu-item {
  color: black;
}

.start-logo {
  height: 2rem;
  cursor: pointer;
  margin-top: 10px;
  margin-bottom: 10px;
}

.start-title {
  font-weight: bold;
  padding-left: 4px;
  cursor: pointer;
}

.menu-selected {
  font-weight: bold;
  color: black;
}

.p-menubar {
  width: 100%;
  padding-left: 8px;
  padding-bottom: 0;
  padding-top: 0;
  border-radius: 0;
  background-color: lightgray;
}

.online {
  color: green;
}

.offline {
  color: red;
}

.no-underline {
  text-decoration: none;
}

.help-button {
  color: black;
}

</style>
