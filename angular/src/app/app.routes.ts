import type { Routes } from '@angular/router';

/**
 * Rotas do app:
 *   /abas/inicio, /abas/receitas, /abas/assistente, /abas/favoritos  → telas com a barra de abas
 *   /receita/:id                                                     → detalhe (sem abas, como no mockup)
 * loadComponent carrega cada tela só quando ela é aberta (lazy loading).
 */
export const routes: Routes = [
  {
    path: 'abas',
    loadComponent: () => import('./paginas/abas/abas.page').then((m) => m.AbasPage),
    children: [
      { path: 'inicio', loadComponent: () => import('./paginas/inicio/inicio.page').then((m) => m.InicioPage) },
      { path: 'receitas', loadComponent: () => import('./paginas/receitas/receitas.page').then((m) => m.ReceitasPage) },
      {
        path: 'assistente',
        loadComponent: () => import('./paginas/assistente/assistente.page').then((m) => m.AssistentePage),
      },
      {
        path: 'favoritos',
        loadComponent: () => import('./paginas/favoritos/favoritos.page').then((m) => m.FavoritosPage),
      },
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
    ],
  },
  { path: 'receita/:id', loadComponent: () => import('./paginas/detalhe/detalhe.page').then((m) => m.DetalhePage) },
  { path: '', redirectTo: 'abas/inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'abas/inicio' },
];
