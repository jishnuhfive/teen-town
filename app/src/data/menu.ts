// src/data/menu.ts
// The Alpharetta High lunch menu, typed from the Fulton County Schools Nutrition screenshots in reference/.
// Format: ISO date -> group -> items. "(V)" marks vegetarian items; groups use the district's own names.
// Lines that start with "w/" are joined to the item above them. A few "w/" lines start a group in the
// screenshots (no item above them); they are kept exactly as shown. THE TEAM MUST RE-CHECK EVERY WEEK
// against the district site before presenting. Condiments are left out on purpose.
import { makeMenuLookup, type MenuDay } from "../lib/menuCycle";
export type { MenuDay };
export const SCHOOL = { name: "Alpharetta High", district: "Fulton County Schools", source: "Fulton County Schools Nutrition" };
export const MILK = ["1% Milk", "Skim Chocolate Milk", "Skim Milk", "Skim Strawberry Milk"]; // served daily (Breakfast, Lunch)

const SALAD = "Signature Romaine & Spinach Side Salad";
const BASKET = "Chef Selection Crispy Chicken Basket";
const SANDWICH = "Chef Selection Hot Sandwich";

// The menus the district actually posted (one month). lookupMenu() below repeats them for any other date.
export const POSTED: Record<string, MenuDay> = {
  // — Week of 28 September —
  "2026-09-28": { groups: {
    "Entree": ["Oven Roasted Wings", "Lemon Pepper Hot Wings w/ Wheat Roll", "Pepperoni Pizza", "Cheese Pizza (V)", "Tangerine Chicken w/ Steamed White Rice"],
    [BASKET]: ["Nashville Hot Chicken Nuggets w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Beef Hot Dog"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Frozen Peach Cup"],
    "Fruit Juice": ["Fruit Punch", "Apple Juice"],
    "Vegetable": ["Edamame Succotash", "Tater Tots", "Baby Carrots"] } },
  "2026-09-29": { groups: {
    "Entree": ["Chipotle Chicken Bites", "Buffalo Chicken Pizza", "Cheese Pizza (V)", "Chipotle Chicken Walking Nachos", "Bacon Cheeseburger"],
    [BASKET]: ["Chicken Tenders w/ Whole Grain Breadstick"],
    "Vegetarian": ["Veggie Pizza", "Cheese Walking Nachos (V)"],
    "Fruit": ["Mango Cubes"],
    "Fruit Juice": ["Fruit Punch"],
    "Vegetable": ["Black Beans", "Seasoned Crinkle Fries", "Baby Carrots"] } },
  "2026-09-30": { groups: {
    "Entree": ["Chicken Tenders w/ Belgian Waffle", "Pepperoni Pizza", "Cheese Pizza (V)", "Honey Sriracha Chicken w/ Steamed White Rice"],
    [BASKET]: ["w/ Whole Grain Breadstick", "Chicken Nuggets"],
    [SANDWICH]: ["Cheeseburger", "Hamburger"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Pineapple Tidbits"],
    "Fruit Juice": ["Orange Pineapple Juice"],
    "Vegetable": ["Mashed Potatoes", "Tater Tots", SALAD, "Carrot & Cucumber"] } },
  "2026-10-01": { groups: {
    "Entree": ["BBQ Texas Fries w/ Wheat Roll", "Meat Lovers Pizza", "Cheese Pizza (V)", "Jalapeno Nachos Grande"],
    [BASKET]: ["Chicken Nuggets w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Chicken Filet Sandwich"],
    "Vegetarian": ["Veggie Pizza", "Jalapeno Cheese Nachos"],
    "Fruit Juice": ["Grape Juice"],
    "Vegetable": ["Roasted Green Beans", "Seasoned Crinkle Fries", "Caesar Side Salad", "Carrot, Cucumber & Cherry Tomatoes"],
    "Bonus": ["Chocolate Chip Cookie"] } },
  "2026-10-02": { groups: {
    "Entree": ["Buffalo Wings", "Oven Roasted Wings w/ Wheat Roll", "Pepperoni Pizza", "Cheese Pizza (V)", "General Tso Chicken w/ Steamed White Rice"],
    [BASKET]: ["Popcorn Chicken w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Pulled BBQ Turkey Sandwich", "Hamburger"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Frozen Mixed Berry Cup"],
    "Fruit Juice": ["Mango Guava Frost", "Strawberry Frost"],
    "Vegetable": ["Tater Tots", SALAD, "Carrot & Cucumber"] } },

  // — Week of 5 October —
  "2026-10-05": { groups: {
    "Entree": ["Buffalo Wings w/ Wheat Roll", "Pepperoni Pizza", "Cheese Pizza (V)", "General Tso Chicken w/ Steamed White Rice"],
    [BASKET]: ["Chicken Tenders w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Beef Hot Dog"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Frozen Peach Cup"],
    "Fruit Juice": ["Fruit Punch"],
    "Vegetable": ["Edamame Succotash", "Seasoned Crinkle Fries", SALAD, "Carrot & Cucumber"] } },
  "2026-10-06": { groups: {
    "Entree": ["Chicken Parmesan w/ Whole Grain Breadstick", "Buffalo Chicken Pizza", "Cheese Pizza (V)", "Chipotle Chicken Walking Nachos"],
    [BASKET]: ["Nashville Hot Chicken Nuggets"],
    [SANDWICH]: ["Cheeseburger", "Hamburger"],
    "Vegetarian": ["Veggie Pizza", "Cheese Walking Nachos (V)"],
    "Fruit": ["Rosy Applesauce", "Frozen Peach Cup"],
    "Fruit Juice": ["Apple Juice"],
    "Vegetable": ["Steamed Broccoli", "Tater Tots", SALAD] } },
  "2026-10-07": { groups: {
    "Entree": ["Chipotle Chicken Bites", "Pepperoni Pizza", "Cheese Pizza (V)", "Sichuan Chicken w/ Chow Mein Noodles"],
    [BASKET]: ["Popcorn Chicken w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Spicy Chicken Sandwich"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Mango Cubes"],
    "Fruit Juice": ["Fruit Punch", "Cranberry Apple Juice"],
    "Vegetable": ["Esquites Street Corn", "Seasoned Crinkle Fries", SALAD, "Carrot & Cucumber"] } },
  "2026-10-08": { groups: {
    "Entree": ["w/ Whole Grain Breadstick", "Meat Lovers Pizza", "Cheese Pizza (V)", "Jalapeno Nachos Grande"],
    [BASKET]: ["Nashville Hot Chicken Nuggets"],
    [SANDWICH]: ["Spicy Chicken Sandwich"],
    "Vegetarian": ["Veggie Pizza", "Jalapeno Cheese Nachos"],
    "Fruit": ["Mango Cubes", "Mandarin Oranges"],
    "Fruit Juice": ["Fruit Punch", "Apple Cherry Juice"],
    "Vegetable": ["Baked Beans", "Tater Tots", "Caesar Side Salad", "Carrot, Cucumber & Cherry Tomatoes"],
    "Bonus": ["Chocolate Chip Cookie"] } },
  "2026-10-09": { groups: {
    "Entree": ["w/ Ranch Chicken Thighs", "Pepperoni Pizza", "Cheese Pizza (V)", "Tangerine Chicken w/ Steamed White Rice"],
    [BASKET]: ["Chicken Tenders w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Cheeseburger", "Hamburger"],
    "Vegetarian": ["Buffalo Pasta (V)", "Veggie Pizza"],
    "Fruit": ["Frozen Mixed Berry Cup"],
    "Fruit Juice": ["Blue Raspberry Frost", "Mango Guava Frost", "Strawberry Frost"],
    "Vegetable": ["Roasted Green Beans", "Seasoned Crinkle Fries", SALAD, "Carrot & Cucumber"] } },

  // — Week of 12 October —
  "2026-10-12": { closed: "No menu posted for this day.", groups: {} },
  "2026-10-13": { groups: {
    "Entree": ["Buffalo Chicken Pizza", "Cheese Pizza (V)", "Chipotle Chicken Walking Nachos"],
    [BASKET]: ["Nashville Hot Chicken Nuggets w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Beef Hot Dog"],
    "Vegetarian": ["w/ Churro Bites", "Veggie Pizza", "Cheese Walking Nachos (V)"],
    "Fruit": ["Frozen Mixed Berry Cup"],
    "Fruit Juice": ["Fruit Punch", "Apple Cherry Juice"],
    "Vegetable": [SALAD, "Carrot, Cucumber & Cherry Tomatoes"] } },
  "2026-10-14": { groups: {
    "Entree": ["Sidewinder BBQ Texas Fries w/ Wheat Roll", "Pepperoni Pizza", "Cheese Pizza (V)", "General Tso Chicken w/ Steamed White Rice"],
    [BASKET]: ["Dill Chicken Bites w/ Whole Grain Roll"],
    [SANDWICH]: ["Cheeseburger", "Hamburger"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Rosy Applesauce"],
    "Fruit Juice": ["Fruit Punch", "Orange Pineapple Juice"],
    "Vegetable": ["Steamed Broccoli", "Tater Tots", SALAD, "Carrot & Cucumber"] } },
  "2026-10-15": { groups: {
    "Entree": ["Low Country Boil w/ Wheat Roll", "Meat Lovers Pizza", "Cheese Pizza (V)", "Asada Jalapeno Chicken Nachos", "Pepperoni Pizza Bites"],
    [BASKET]: ["Popcorn Chicken w/ Whole Grain Breadstick"],
    "Vegetarian": ["Veggie Pizza", "Jalapeno Cheese Nachos"],
    "Fruit": ["Rosy Applesauce", "Sliced Peaches"],
    "Fruit Juice": ["Fruit Punch", "Orange Juice", "Apple Juice"],
    "Vegetable": ["Baked Beans", "Seasoned Crinkle Fries", "Caesar Side Salad", "Carrot, Cucumber & Cherry Tomatoes"],
    "Bonus": ["Pineapple Dole Whip"] } },
  "2026-10-16": { groups: {
    "Entree": ["Buffalo Wings", "Oven Roasted Wings", "Pepperoni Pizza", "Cheese Pizza (V)", "Tangerine Chicken w/ Steamed White Rice"],
    [BASKET]: ["Chicken Tenders w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Clux Deluxe Chicken Filet Sandwich"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Sliced Peaches", "Frozen Peach Cup"],
    "Fruit Juice": ["Strawberry Frost", "Watermelon Fuego Frost"],
    "Vegetable": ["Kickin Cajun Carrots", "Tater Tots", SALAD, "Carrot & Cucumber"] } },

  // — Week of 19 October —
  "2026-10-19": { groups: {
    "Entree": ["Buffalo Wings", "Oven Roasted Wings w/ Wheat Roll", "Pepperoni Pizza", "Cheese Pizza (V)", "General Tso Chicken w/ Steamed White Rice"],
    [BASKET]: ["Chicken Tenders w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Philly Beef Sub Sandwich"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Frozen Mixed Berry Cup"],
    "Fruit Juice": ["Fruit Punch", "Grape Juice"],
    "Vegetable": ["Kickin Cajun Carrots", "Seasoned Crinkle Fries", SALAD, "Carrot & Cucumber"] } },
  "2026-10-20": { groups: {
    "Grain": ["w/ Cilantro Lime Rice"],
    "Entree": ["Chipotle Chicken", "Buffalo Chicken Pizza", "Cheese Pizza (V)", "Chipotle Chicken Walking Nachos"],
    [BASKET]: ["Dill Chicken Bites w/ Whole Grain Roll"],
    [SANDWICH]: ["Spicy Chicken Sandwich"],
    "Vegetarian": ["Veggie Pizza", "Cheese Walking Nachos (V)"],
    "Fruit": ["Rosy Applesauce"],
    "Fruit Juice": ["Fruit Punch", "Apple Cherry Juice"],
    "Vegetable": ["Black Beans", "Tater Tots", SALAD, "Carrot, Cucumber & Cherry Tomatoes"] } },
  "2026-10-21": { groups: {
    "Entree": ["Spicy Street Corn Mac & Cheese", "Pepperoni Pizza", "Cheese Pizza (V)", "Tangerine Chicken w/ Steamed White Rice"],
    [BASKET]: ["w/ Whole Grain Breadstick", "Popcorn Chicken"],
    [SANDWICH]: ["Cheeseburger", "Hamburger"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Applesauce", "Mandarin Oranges"],
    "Fruit Juice": ["Cranberry Apple Juice"],
    "Vegetable": ["Edamame Succotash", SALAD, "Carrot & Cucumber"] } },
  "2026-10-22": { groups: {
    "Entree": ["Meat Lovers Pizza", "Cheese Pizza (V)", "Jalapeno Nachos Grande", "Glazed Chicken Drumstick w/ Wheat Roll"],
    [BASKET]: ["Nashville Hot Chicken Nuggets w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Chicken Filet Sandwich"],
    "Vegetarian": ["Veggie Pizza", "Cheese Nachos (V)"],
    "Fruit": ["Sliced Peaches"],
    "Fruit Juice": ["Apple Juice", "Orange Pineapple Juice"],
    "Vegetable": ["Steamed Broccoli", "Tater Tots", "Caesar Side Salad", "Carrot, Cucumber & Cherry Tomatoes"],
    "Bonus": ["Chocolate Chip Cookie"] } },
  "2026-10-23": { groups: {
    "New": ["Teriyaki Chicken"],
    "Entree": ["Cajun Alfredo Pasta w/ Cajun Kielbasa Pasta Topper", "Pepperoni Pizza", "Cheese Pizza (V) w/ Woodles Cup"],
    [BASKET]: ["Chicken Tenders w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Spicy Chicken Sandwich"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Frozen Mixed Berry Cup"],
    "Fruit Juice": ["Mango Guava Frost", "Strawberry Frost"],
    "Vegetable": ["Buffalo Cauliflower", "Seasoned Crinkle Fries", SALAD, "Carrot & Cucumber"] } },

  // — Week of 26 October (given in the build prompt; re-check against the district site) —
  "2026-10-26": { groups: {
    "Entree": ["Buffalo Wings w/ Wheat Roll", "Pepperoni Pizza", "Cheese Pizza (V)", "Tangerine Chicken w/ Steamed White Rice"],
    [BASKET]: ["Chicken Tenders w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Cheeseburger", "Hamburger"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Frozen Peach Cup"],
    "Fruit Juice": ["Fruit Punch", "Grape Juice"],
    "Vegetable": ["Edamame Succotash", "Tater Tots", SALAD, "Carrot & Cucumber"] } },
  "2026-10-27": { groups: {
    "Entree": ["Jerk Chicken Topper", "Buffalo Chicken Pizza", "Cheese Pizza (V)", "Chipotle Chicken Walking Nachos"],
    [BASKET]: ["Dill Chicken Bites w/ Whole Grain Roll"],
    [SANDWICH]: ["Chicken Filet Sandwich"],
    "Vegetarian": ["Jerk Alfredo Pasta w/ Wild Mike's Stuffed Breadstick", "Veggie Pizza", "Cheese Walking Nachos (V)"],
    "Fruit": ["Rosy Applesauce"],
    "Fruit Juice": ["Fruit Punch", "Apple Cherry Juice", "Orange Pineapple Juice"],
    "Vegetable": ["Seasoned Crinkle Fries", SALAD, "Carrot, Cucumber & Cherry Tomatoes"] } },
  "2026-10-28": { groups: {
    "Entree": ["Chicken Tenders w/ Belgian Waffle", "Pepperoni Pizza", "Cheese Pizza (V)", "Honey Sriracha Chicken w/ Steamed White Rice"],
    [BASKET]: ["Popcorn Chicken w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Cheeseburger", "Hamburger"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Rosy Applesauce", "Sliced Peaches"],
    "Fruit Juice": ["Apple Cherry Juice", "Orange Juice", "Orange Pineapple Juice"],
    "Vegetable": ["Mashed Potatoes", "Tater Tots", SALAD, "Carrot & Cucumber"] } },
  "2026-10-29": { groups: {
    "Entree": ["BBQ Texas Fries w/ Wheat Roll", "Meat Lovers Pizza", "Cheese Pizza (V)", "Jalapeno Nachos Grande"],
    [BASKET]: ["Nashville Hot Chicken Nuggets w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Chicken Filet Sandwich"],
    "Vegetarian": ["Veggie Pizza", "Jalapeno Cheese Nachos"],
    "Fruit": ["Pineapple Tidbits"],
    "Fruit Juice": ["Apple Juice", "Grape Juice"],
    "Vegetable": ["Yellow Italian Squash", "Seasoned Crinkle Fries", "Caesar Side Salad", "Carrot, Cucumber & Cherry Tomatoes"],
    "Bonus": ["Chocolate Chip Cookie"] } },
  "2026-10-30": { groups: {
    "Entree": ["Buffalo Wings", "Oven Roasted Wings w/ Wheat Roll", "Pepperoni Pizza", "Cheese Pizza (V)", "General Tso Chicken w/ Steamed White Rice"],
    [BASKET]: ["Chicken Tenders w/ Whole Grain Breadstick"],
    [SANDWICH]: ["Beef Hot Dog"],
    "Vegetarian": ["Veggie Pizza"],
    "Fruit": ["Frozen Mixed Berry Cup"],
    "Fruit Juice": ["Mango Guava Frost", "Strawberry Frost"],
    "Vegetable": ["Steamed Broccoli", "Tater Tots", SALAD, "Carrot & Cucumber"] } },
};

// A menu for ANY date: the posted menu first, otherwise the same day of the repeating monthly cycle.
export const lookupMenu = makeMenuLookup(POSTED);

export type MenuItem = { name: string; veg: boolean };

// "(V)" becomes a veg flag and leaves the visible name; everything in the "Vegetarian" group is vegetarian too.
export function parseItem(raw: string, group: string): MenuItem {
  const veg = /\(V\)/.test(raw) || group === "Vegetarian";
  return { name: raw.replace(/\s*\(V\)\s*/g, " ").replace(/\s+/g, " ").trim(), veg };
}
