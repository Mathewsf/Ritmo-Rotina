self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const home = self.registration.scope;
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const app = pages.find((client) => client.url === home || client.url === `${home}index.html`);
    if (app) await app.focus();
    else await self.clients.openWindow(home);
  })());
});
