// Standardized categories for the news application
// Used across Create Post, Edit Post, Search filters, and Home page

export const NEWS_CATEGORIES = [
  {
    value: "world",
    label: "World",
    displayName: "World News",
    emoji: "🌍"
  },
  {
    value: "sports", 
    label: "Sports",
    displayName: "Sports News",
    emoji: "⚽"
  },
  {
    value: "tech",
    label: "Tech", 
    displayName: "Technology",
    emoji: "💻"
  },
  {
    value: "entertainment",
    label: "Entertainment",
    displayName: "Entertainment",
    emoji: "🎬"
  },
  {
    value: "kids",
    label: "Kids",
    displayName: "Kids & Family",
    emoji: "👦"
  },
  {
    value: "seniors",
    label: "Seniors", 
    displayName: "Senior Citizens",
    emoji: "👴"
  },
  {
    value: "health",
    label: "Health",
    displayName: "Health & Wellness", 
    emoji: "🏥"
  },
  {
    value: "business",
    label: "Business",
    displayName: "Business & Finance",
    emoji: "💼"
  },
  {
    value: "local",
    label: "Local",
    displayName: "Local News",
    emoji: "🏠"
  }
]

// Helper function to get category by value
export const getCategoryByValue = (value) => {
  return NEWS_CATEGORIES.find(cat => cat.value === value)
}

// Helper function to get category display name
export const getCategoryDisplayName = (value) => {
  const category = getCategoryByValue(value)
  return category ? category.displayName : value
}

// Helper function to get category emoji
export const getCategoryEmoji = (value) => {
  const category = getCategoryByValue(value)
  return category ? category.emoji : "📰"
}
