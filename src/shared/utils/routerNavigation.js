let navigate

export function registerRouterNavigation(router) {
  navigate = router.navigate.bind(router)
}

export function navigateWithRouter(to) {
  return navigate(to)
}
