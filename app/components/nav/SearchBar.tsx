"use client";

import { useRouter } from "next/navigation";
import queryString from "query-string";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { FiSearch } from "react-icons/fi";

const SearchBar = () => {
  const router = useRouter();
  const { register, handleSubmit } = useForm<FieldValues>({ defaultValues: { searchTerm: "" } });

  const onSubmit: SubmitHandler<FieldValues> = (data) => {
    if (!data.searchTerm) return router.push("/");
    router.push(
      queryString.stringifyUrl({ url: "/", query: { searchTerm: data.searchTerm.trim() } }, { skipNull: true })
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} role="search" className="flex gap-2 w-full">
      <label className="flex-1 min-w-0 flex items-center gap-2.5 h-[40px] px-3 rounded-[10px] bg-surface-field border border-[#DDE1DF] focus-within:border-brand focus-within:ring-2 focus-within:ring-brand-100">
        <FiSearch className="text-ink-muted shrink-0" aria-hidden="true" />
        <span className="sr-only">Search products</span>
        <input
          autoComplete="off"
          {...register("searchTerm")}
          type="search"
          placeholder="Search phones, laptops, audio…"
          className="flex-1 min-w-0 bg-transparent outline-none text-sm text-ink placeholder:text-ink-muted"
        />
      </label>
      <button
        type="submit"
        className="hidden md:block h-[40px] px-5 rounded-[10px] bg-brand hover:bg-brand-800 text-white text-sm font-bold"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
