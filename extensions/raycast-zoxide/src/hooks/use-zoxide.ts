import { useExec } from "@raycast/utils";

export const useZoxide = (command: string, options?: object) => {
  options = {
    shell: true,
    env: {
      // PATH: "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin",
      // PATH: `C:\\WINDOWS\\System32\\WindowsPowerShell\\v1.0;C:\\ProgramData\\chocolatey\\bin;C:\\Program Files\\Git\\cmd`,
      PATH: process.env.PATH,
    },
    ...options,
  };

  const { isLoading, data, revalidate } = useExec(`zoxide ${command}`, options);
  return { isLoading, data, revalidate };
};
