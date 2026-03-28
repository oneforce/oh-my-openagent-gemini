export type OpenCodeBinaryType = "opencode" | "opencode-desktop" | "gemini-cli"

export type OpenCodeConfigDirOptions = {
  binary: OpenCodeBinaryType
  version?: string | null
  checkExisting?: boolean
}

export type OpenCodeConfigPaths = {
  configDir: string
  configJson: string
  configJsonc: string
  packageJson: string
  omoConfig: string
}
