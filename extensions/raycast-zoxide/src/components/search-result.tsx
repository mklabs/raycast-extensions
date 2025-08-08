import {
  ActionPanel,
  Action,
  List,
  open,
  Icon,
  showToast,
  Toast,
  getPreferenceValues,
  Application,
  closeMainWindow
} from "@raycast/api";
import { useCachedState, showFailureToast } from "@raycast/utils";
// import { AddFromFinderAction } from "@components/add-from-finder-action";
import { useZoxide } from "@hooks/use-zoxide";
import { basename, dirname } from "path";
import { base64ShellSanitize } from "@utils/misc";
import { exec as nodeExec } from "child_process";
import { promisify } from "util";

const exec = promisify(nodeExec);

export const SearchResult = ({ searchResult }: { searchResult: SearchResult }) => {
  const [, setRemovedKeys] = useCachedState<string[]>("removed-keys", []);
  const { "open-in": openIn } = getPreferenceValues<{ "open-in": Application }>();

  const { revalidate: addQuery } = useZoxide(`add "${base64ShellSanitize(searchResult.originalPath)}"`, {
    keepPreviousData: false,
    execute: false,
  });

  const { revalidate: removeQuery } = useZoxide(`remove "${base64ShellSanitize(searchResult.originalPath)}"`, {
    keepPreviousData: false,
    execute: false,
  });

  const folder = basename(searchResult.path);
  const parent = dirname(searchResult.path) === "." ? "/" : dirname(searchResult.path);

  const openResult = async () => {
    try {
      addQuery();
      open(searchResult.originalPath, openIn?.bundleId || "Finder");
    } catch (error) {
      showFailureToast(error, { title: "Failed to open folder" });
    }
  };

  const openInTerminal = async () => {
    const command = `wt -w 0 nt -d "${searchResult.originalPath}" pwsh`;

    try {
      addQuery();

      await exec(command);

      await showToast({
        style: Toast.Style.Success,
        title: "Terminal Launched",
      });

      await closeMainWindow(); 

    } catch (error: any) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to open terminal",
        message: error.message,
      });
    }
  };

  const removeResult = async () => {
    try {
      removeQuery();
      setRemovedKeys((prev) => prev.concat([searchResult.key]));
      showToast({
        style: Toast.Style.Success,
        title: "Removed from zoxide",
        message: searchResult.path,
      });
    } catch (error) {
      showFailureToast(error, { title: "Failed to remove from zoxide" });
    }
  };

  return (
    <List.Item
      id={searchResult.key}
      title={folder}
      subtitle={parent}
      icon={{ fileIcon: searchResult.originalPath || searchResult.path }}
      accessories={[{ tag: { value: searchResult.score || "0.0" } }]}
      actions={
        <ActionPanel>
          <ActionPanel.Section>
            <Action title="Open Folder" onAction={openResult} />
            <Action title="Open In Terminal" onAction={openInTerminal} />
          </ActionPanel.Section>
          <ActionPanel.Section>
            <Action.CopyToClipboard
              title="Copy Path"
              icon={Icon.Clipboard}
              shortcut={{ modifiers: ["cmd"], key: "c" }}
              content={searchResult.path}
            />
            {/* <AddFromFinderAction /> */}
            {searchResult.score && (
              <Action
                title="Remove Result"
                icon={Icon.Trash}
                shortcut={{ modifiers: ["ctrl"], key: "x" }}
                style={Action.Style.Destructive}
                onAction={removeResult}
              />
            )}
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
};

export interface SearchResult {
  key: string;
  path: string;
  originalPath: string;
  score?: string;
}

export default SearchResult;
