"use client";

import React, { useEffect, useState } from "react";
import clsx from "clsx";
import data from "@/about/about_db.json";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import parse from "html-react-parser";
import Icon from "../components/icons";

type FileType = {
  type: "file";
  title: string;
  lang?: string;
  path?: string;
};

type FolderType = {
  type: "folder";
  title: string;
  items?: AboutNode[];
};

type AboutNode = FolderType | FileType;

const aboutTree = data as AboutNode[];

export default function AboutClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const fileParam = searchParams.get("file");
  const titleParam = searchParams.get("title");

  const [activeApp, setActiveApp] = useState(0);
  const [hideApp, setHideApp] = useState(false);

  const [activeFile, setActiveFile] = useState<FileType>({
    type: "file",
    path: fileParam || "main.md",
    title: titleParam || "readme.md",
    lang: "md",
  });

  const [activeFolders, setActiveFolders] = useState<string[]>([]);
  const [activeBody, setActiveBody] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const filePath = activeFile.path;
    if (!filePath) return;

    const controller = new AbortController();

    async function loadFile() {
      try {
        const res = await fetch(
          `/api/about?dir=${encodeURIComponent(filePath!)}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          setActiveBody(["Data not found!"]);
          setLoaded(true);
          return;
        }
        const payload = (await res.json()) as { data?: string };
        setActiveBody(payload.data ? payload.data.split("\n") : []);
        setLoaded(true);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setActiveBody(["Failed to load file."]);
          setLoaded(true);
        }
      }
    }

    loadFile();
    return () => controller.abort();
  }, [activeFile.path]);

  const selectFile = (file: FileType) => {
    setActiveFile(file);
    setLoaded(false);
    if (file.path) {
      const params = new URLSearchParams({
        file: file.path,
        title: file.title,
      });
      router.push(`${pathname}?${params.toString()}`);
    }
  };

  const toggleFolder = (folderKey: string) => {
    setActiveFolders((prev) =>
      prev.includes(folderKey)
        ? prev.filter((item) => item !== folderKey)
        : [...prev, folderKey]
    );
  };

  const handleSelectApp = (app: number) => {
    if (activeApp === app) {
      setHideApp((prev) => !prev);
    } else {
      setHideApp(false);
      setActiveApp(app);
    }
  };

  return (
    <div className="ab-wrap">
      <div className="apps">
        <div
          title="files"
          className={clsx("el", activeApp === 0 && "active", hideApp && "hidden")}
          onClick={() => handleSelectApp(0)}
        >
          <svg
            width="24"
            height="25"
            viewBox="0 0 24 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_64_2711)">
              <path
                d="M3 3.65186H21C21.2652 3.65186 21.5196 3.75721 21.7071 3.94475C21.8946 4.13228 22 4.38664 22 4.65186V20.6519C22 20.9171 21.8946 21.1714 21.7071 21.359C21.5196 21.5465 21.2652 21.6519 21 21.6519H3C2.73478 21.6519 2.48043 21.5465 2.29289 21.359C2.10536 21.1714 2 20.9171 2 20.6519V4.65186C2 4.38664 2.10536 4.13228 2.29289 3.94475C2.48043 3.75721 2.73478 3.65186 3 3.65186ZM12 15.6519V17.6519H18V15.6519H12ZM8.414 12.6519L5.586 15.4799L7 16.8949L11.243 12.6519L7 8.40886L5.586 9.82386L8.414 12.6519Z"
                fill="#607B96"
              />
            </g>
            <defs>
              <clipPath id="clip0_64_2711">
                <rect width="24" height="24" fill="white" transform="translate(0 0.651855)" />
              </clipPath>
            </defs>
          </svg>
        </div>

        <div
          title="search"
          className={clsx("el", activeApp === 1 && "active", hideApp && "hidden")}
          onClick={() => handleSelectApp(1)}
        >
          <svg
            width="24"
            height="25"
            viewBox="0 0 24 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_64_2708)">
              <path
                d="M5 20.6519H19V22.6519H5V20.6519ZM12 18.6519C9.87827 18.6519 7.84344 17.809 6.34315 16.3087C4.84285 14.8084 4 12.7736 4 10.6519C4 8.53012 4.84285 6.49529 6.34315 4.995C7.84344 3.49471 9.87827 2.65186 12 2.65186C14.1217 2.65186 16.1566 3.49471 17.6569 4.995C19.1571 6.49529 20 8.53012 20 10.6519C20 12.7736 19.1571 14.8084 17.6569 16.3087C16.1566 17.809 14.1217 18.6519 12 18.6519Z"
                fill="#607B96"
              />
            </g>
            <defs>
              <clipPath id="clip0_64_2708">
                <rect width="24" height="24" fill="white" transform="translate(0 0.651855)" />
              </clipPath>
            </defs>
          </svg>
        </div>

        <div
          title="hobbies"
          className={clsx("el", activeApp === 2 && "active", hideApp && "hidden")}
          onClick={() => handleSelectApp(2)}
        >
          <svg
            width="24"
            height="25"
            viewBox="0 0 24 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_64_2705)">
              <path
                d="M17 4.87793C18.5913 4.87793 20.1174 5.51007 21.2426 6.63529C22.3679 7.76051 23 9.28663 23 10.8779V14.8779C23 16.4692 22.3679 17.9954 21.2426 19.1206C20.1174 20.2458 18.5913 20.8779 17 20.8779H7C5.4087 20.8779 3.88258 20.2458 2.75736 19.1206C1.63214 17.9954 1 16.4692 1 14.8779V10.8779C1 9.28663 1.63214 7.76051 2.75736 6.63529C3.88258 5.51007 5.4087 4.87793 7 4.87793H17ZM10 9.87793H8V11.8779H6V13.8779H7.999L8 15.8779H10L9.999 13.8779H12V11.8779H10V9.87793ZM18 13.8779H16V15.8779H18V13.8779ZM16 9.87793H14V11.8779H16V9.87793Z"
                fill="#607B96"
              />
            </g>
            <defs>
              <clipPath id="clip0_64_2705">
                <rect width="24" height="24" fill="white" transform="translate(0 0.87793)" />
              </clipPath>
            </defs>
          </svg>
        </div>
      </div>

      <div
        className={clsx(
          "s_section",
          activeApp === 0 ? "files" : "other_app",
          hideApp && "hidden"
        )}
      >
        {activeApp === 0 ? (
          <MapFiles
            items={aboutTree}
            activeFile={activeFile}
            activeFolders={activeFolders}
            dirLevel={0}
            parentKey=""
            onSelectFile={selectFile}
            onToggleFolder={toggleFolder}
          />
        ) : (
          <>Coming soon</>
        )}
      </div>

      <div className="code-ed">
        <div className="code-tabs gr">./{activeFile.path}</div>
        <ol className="code">
          {loaded ? (
            activeBody.map((el, i) => <li key={i}>{parse(el)}</li>)
          ) : (
            <li className="gr">{/* Loading... */}</li>
          )}
        </ol>
      </div>
      <div className="snippets" />
    </div>
  );
}

type MapFilesProps = {
  items: AboutNode[];
  activeFile: FileType;
  activeFolders: string[];
  dirLevel: number;
  parentKey: string;
  onSelectFile: (file: FileType) => void;
  onToggleFolder: (folderKey: string) => void;
};

function MapFiles({
  items,
  activeFile,
  activeFolders,
  dirLevel,
  parentKey,
  onSelectFile,
  onToggleFolder,
}: MapFilesProps) {
  return (
    <>
      {items.map((el, i) => {
        const nodeKey = parentKey ? `${parentKey}/${el.title}` : el.title;
        const isOpen = el.type === "folder" && activeFolders.includes(nodeKey);
        const isActiveFile =
          el.type === "file" &&
          el.path === activeFile.path &&
          el.title === activeFile.title;

        return (
          <div
            style={{ marginLeft: dirLevel === 0 ? 0 : dirLevel * 3 + 12 }}
            key={nodeKey}
            className={clsx(
              "files",
              dirLevel > 0 && "sub_files",
              i === 0 && "first_item",
              i === items.length - 1 && "last_item"
            )}
          >
            <div
              style={{
                paddingLeft: dirLevel === 0 ? 6 : dirLevel * 6,
                marginLeft: dirLevel === 0 ? 0 : 3,
              }}
              onClick={() =>
                el.type === "file" ? onSelectFile(el) : onToggleFolder(nodeKey)
              }
              className={clsx(
                "f_item",
                el.type === "file" ? "file" : "folder",
                isActiveFile && "active"
              )}
            >
              <div
                className={clsx(
                  "f_icon",
                  el.type === "file" && "file",
                  isOpen && "active_folder"
                )}
              >
                <Icon name="arrow-right" />
                <Icon name={el.type === "file" ? "file" : "folder"} />
              </div>
              <div className="file_title">
                <span>{el.title}</span>
              </div>
            </div>

            {isOpen && el.items && (
              <MapFiles
                dirLevel={dirLevel + 1}
                parentKey={nodeKey}
                items={el.items}
                activeFile={activeFile}
                activeFolders={activeFolders}
                onSelectFile={onSelectFile}
                onToggleFolder={onToggleFolder}
              />
            )}
          </div>
        );
      })}
    </>
  );
}
