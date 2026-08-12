import { Search } from "lucide-react";
import "./SearchBar.css";

function SearchBar() {
  const handleSearch = (e) => {
    e.preventDefault();

    const searchValue = e.target.search.value;

    if (searchValue.trim()) {
      console.log("Searching for:", searchValue);
    }
  };

  return (
    <section className="search-section">

      <div className="container">

        <form className="search-box" onSubmit={handleSearch}>

          <div className="search-icon">
            <Search size={23} />
          </div>

          <input
            type="text"
            name="search"
            placeholder="Search for products, doctors, therapists, resources..."
          />

          <button type="submit">
            Search
          </button>

        </form>

      </div>

    </section>
  );
}

export default SearchBar;