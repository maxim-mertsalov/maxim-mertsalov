"use client";

import "./projects.scss";
import data from "./projects.json";
import Image from "next/image";
import clsx from "clsx";
import { useMemo, useState } from "react";

const ALL_CATEGORIES = Array.from(
  new Set(data.flatMap((project) => project.category))
);

export default function ProjectsClient() {
  const [prjHide, setPrjHide] = useState(true);
  const [activeCategories, setActiveCategories] = useState<string[]>([]);

  const toggleCategory = (val: string) => {
    setActiveCategories((prev) =>
      prev.includes(val) ? prev.filter((el) => el !== val) : [...prev, val]
    );
  };

  const projectsData = useMemo(() => {
    const filtered = data.filter(
      (el) =>
        activeCategories.length === 0 ||
        el.category.some((cat) => activeCategories.includes(cat))
    );
    return filtered.reverse();
  }, [activeCategories]);

  return (
    <div className="prj-wrap">
      <div className={clsx("prj-cat", prjHide && "hide")}>
        <div className="prj-tt" onClick={() => setPrjHide((prev) => !prev)}>
          projects
        </div>
        <div className="prj-cats">
          {ALL_CATEGORIES.map((el) => (
            <div key={el}>
              <input
                value={el}
                checked={activeCategories.includes(el)}
                onChange={() => toggleCategory(el)}
                type="checkbox"
                name={`sort_cat_${el}`}
                id={`sort_cat_${el}`}
              />
              <label htmlFor={`sort_cat_${el}`}>{el}</label>
            </div>
          ))}
        </div>
      </div>

      <div className="prjcts">
        <div className="code-tabs" />
        <div className="objects">
          <div className="o-wrap">
            {projectsData.map((el) => (
              <div key={el.id} className="project">
                <div className="p-tt">
                  Project {el.id} <span>{"//"} {el.title}</span>
                </div>
                <div className="p-card">
                  <div className="div">
                    <Image
                      src={el.preview || "/template-project.png"}
                      width={380}
                      height={150}
                      alt={`${el.title} image`}
                    />
                  </div>
                  <div className="hashtags">
                    {el.category.map((hs) => (
                      <a
                        key={hs}
                        href={`#${hs}`}
                        onClick={(e) => {
                          e.preventDefault();
                          toggleCategory(hs);
                        }}
                      >
                        #{hs}
                      </a>
                    ))}
                  </div>
                  <p>{el.desc}</p>
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btnp"
                    href={el.link}
                  >
                    view-project
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
