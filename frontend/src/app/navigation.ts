export function navigate(path: string) {
  window.history.pushState({}, "", path)
  window.dispatchEvent(new PopStateEvent("popstate"))
}

export function currentPath() {
  return window.location.pathname
}

export function pathMatches(itemPath: string | undefined, activePath: string) {
  if (!itemPath) {
    return false
  }
  if (itemPath === "/") {
    return activePath === "/"
  }
  return activePath === itemPath || activePath.startsWith(`${itemPath}/`)
}
