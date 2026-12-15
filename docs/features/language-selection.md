# Feature: language-selection

**Estado**: En progreso | **Última actualización**: 2026-12-15
**Alcance**: ruta/pantalla: menú de usuario (icono de menú de la cabecera, todas las rutas autenticadas) | mercados/variantes: idiomas `en`, `es`, `ca`, `fr` | dispositivos: 320, 768, 1440
**Fuente**: petición del usuario

## Historia de Usuario
- **Como** usuario autenticado
- **Quiero** cambiar el idioma de la aplicación desde el menú de usuario
- **Para** usar la aplicación en mi idioma

## Criterios de Aceptación
<!-- layer: ac = comprobable en la app desplegada/preview · regression = test automático del repo · manual = lo juzga una persona -->
- [ ] **AC-01: Opciones de idioma en el menú** `layer: regression`
  - **Dado** un usuario autenticado
  - **Cuando** abre el menú de usuario
  - **Entonces** ve un grupo con el título "Language" y cuatro opciones de radio: "English", "Español", "Català" y "Français". `derived`: "having a multi language project with a setting in the user panel to change the language"

- [ ] **AC-02: Idioma actual marcado** `layer: regression`
  - **Dado** que el idioma activo es `en`
  - **Cuando** abre el menú de usuario
  - **Entonces** la opción "English" tiene `aria-checked="true"` y las otras tres no. `derived`

- [ ] **AC-03: Cambiar de idioma** `layer: regression` `critical`
  - **Dado** que el idioma activo es `en`
  - **Cuando** selecciona "Français"
  - **Entonces** el título del grupo pasa a "Langue", `document.documentElement.lang` vale `fr` y `localStorage['language']` vale `fr`. `derived`

- [ ] **AC-04: Idioma inicial** `layer: regression`
  - **Dado** que `localStorage['language']` vale `ca`
  - **Cuando** carga la aplicación
  - **Entonces** el idioma activo es `ca` y `<html lang>` vale `ca`. `derived`

- [ ] **AC-05: Persistencia entre visitas** `layer: ac`
  - **Dado** que el usuario eligió "Español"
  - **Cuando** recarga la página
  - **Entonces** el título del grupo de idioma sigue siendo "Idioma" y "Español" sigue marcado. `derived`

- [ ] **AC-11: Textos traducidos en toda la aplicación** `layer: ac` `critical`
  - **Dado** que el idioma activo es `fr` y la sesión está iniciada
  - **Cuando** recorre las pestañas del panel
  - **Entonces** las pestañas se llaman "Résumé", "Carnet de vols", "Statistiques" y "Paiements", y el botón de la cabecera dice "Nouvelle entrée". `derived`: "multi language project"

- [ ] **AC-12: Fechas según el idioma** `layer: regression`
  - **Dado** que el idioma activo es `es` y existe una entrada con fecha `2026-03-01`
  - **Cuando** se muestra en el registro de vuelos
  - **Entonces** la fecha se ve como "1 mar 2026" y el encabezado del mes como "marzo de 2026". `derived`

- [ ] **AC-13: Plurales correctos** `layer: regression`
  - **Dado** que el idioma activo es `ca`
  - **Cuando** un mes tiene 1 vuelo y otro tiene 2
  - **Entonces** los resúmenes dicen "1 vol" y "2 vols". `derived`

- [ ] **AC-14: Mensajes de validación traducidos** `layer: regression`
  - **Dado** que el idioma activo es `es` y el formulario de entrada está abierto
  - **Cuando** se envía con 0 minutos
  - **Entonces** el error dice "Los minutos deben ser mayores que 0". `derived`

## Edge Cases y Validaciones
- [ ] **AC-06: Valor guardado no soportado** `layer: regression`
  - **Dado** que `localStorage['language']` vale `de`
  - **Cuando** carga la aplicación
  - **Entonces** se ignora el valor guardado y se usa el idioma del navegador si es `en`, `es`, `ca` o `fr`; si no, `en`. `derived`

- [ ] **AC-07: Sin preferencia guardada** `layer: regression`
  - **Dado** que no hay `localStorage['language']` y `navigator.language` vale `es-ES`
  - **Cuando** carga la aplicación
  - **Entonces** el idioma activo es `es`. `derived`

- [ ] **AC-08: localStorage no disponible** `layer: regression`
  - **Dado** que el acceso a `localStorage` lanza una excepción
  - **Cuando** carga la aplicación o el usuario cambia de idioma
  - **Entonces** no se produce ningún error visible; el idioma cambia durante la sesión pero no se recuerda al recargar. `derived`

- [ ] **AC-09: Traducciones completas** `layer: regression`
  - **Dado** los ficheros `src/locales/en.json`, `es.json`, `ca.json` y `fr.json`
  - **Cuando** se ejecuta la suite de tests
  - **Entonces** los cuatro tienen exactamente el mismo árbol de claves. `derived`

- [ ] **AC-10: Preferencia en backend** `layer: manual` `needs-clarification`
  - **Dado** que la preferencia solo se guarda en `localStorage`
  - **Cuando** el usuario inicia sesión desde otro navegador o dispositivo
  - **Entonces** falta definir si debe recuperar su idioma. Pendiente: endpoint de perfil en el backend (`TODO(backend)` en `src/i18n/i18n.helpers.ts`).

- [ ] **AC-15: Textos largos en francés no se salen de la tarjeta en móvil** `layer: ac`
  - **Dado** que el idioma activo es `fr`, el ancho de pantalla es 390 px y se muestra "Vols à confirmer"
  - **Cuando** se ve la fila de acciones "Mon nom", "Analyser l'historique" y "Synchroniser maintenant"
  - **Entonces** el borde derecho de "Synchroniser maintenant" queda dentro de los 390 px (antes terminaba en x=420; en `en` termina en x=271) y la fila salta de línea sin cortar ningún texto. `derived`: hallado en la preview al comprobar AC-11 a 390 px
  - **Y** a 320 px, en "Paiements", el título "Individuel" cabe en una línea (altura 21 px, no 42 px) y "Voir les impayés" va debajo del texto, no a su lado (antes dejaba la columna de texto en 63 px; en `en` eran 85 px). `derived`: hallado en la preview al comprobar AC-11 a 320 px

## Comprobaciones manuales
- [ ] El menú de usuario con el grupo de idioma no se corta ni desborda en 320 px, 768 px y 1440 px, en tema claro y oscuro.
- [ ] Las traducciones de `ca` y `fr` suenan naturales para un hablante nativo.
