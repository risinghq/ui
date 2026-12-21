import { Resizable } from "@risinghq/ui/solid/resizable";

export default function Nested() {
  return (
    <Resizable
      style={{ "block-size": "18rem" }}
      panels={[
        {
          value: "files",
          label: "Files",
          size: 30,
          min: 20,
          content: <p>Files</p>,
        },
        {
          value: "work",
          label: "Work",
          content: (
            <Resizable
              orientation="vertical"
              panels={[
                {
                  value: "editor",
                  label: "Editor",
                  size: 65,
                  min: 25,
                  content: <p>Editor</p>,
                },
                {
                  value: "terminal",
                  label: "Terminal",
                  min: 15,
                  content: <p>Terminal</p>,
                },
              ]}
            />
          ),
        },
      ]}
    />
  );
}
