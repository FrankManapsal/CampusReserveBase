import React from 'react'; // Removed unused useState
import {
    createBrowserRouter,
    RouterProvider,
    Link,
    Outlet,
} from 'react-router-dom';

import cart_icon from './Icons/cart_icon.svg'

import './Animations/underline.css';

// Your imported components
// Added .jsx extensions to fix the resolution error
import LandingpageComponent from './Components/Landingpage.jsx';
import UniformsPage from './Components/UniformsPage.jsx';
import SuppliesPage from './Components/SuppliesPage.jsx';
import NotFoundPage from './Components/NotFoundPage.jsx';
import AccessoriesPage from './Components/Accessories.jsx';
import TextbooksPage from './Components/TextbooksPage.jsx';
import CartPage from './Components/CartPage.jsx';
import Admin from './Components/Admin/Admin.jsx'

function Navigator() {
    const linkHoverEffectClasses =
        'inline-block relative hover:text-gray-300 hover:underline underline-offset-4 decoration-2 decoration-gray-300 transition-colors';

    return (
        <nav className="bg-gray-800 text-white p-4 flex justify-end items-center px-8">
            {' '}
            <ul className="flex space-x-6">
                <li>
                    <Link to="/" className={'animated-underline'}>
                        Home
                    </Link>
                </li>
                <li>
                    <Link to="/uniforms" className={'animated-underline'}>
                        Uniforms
                    </Link>
                </li>
                <li>
                    <Link to="/supplies" className={'animated-underline'}>
                        Supplies
                    </Link>
                </li>
                <li>
                    <Link to="/textbooks" className={'animated-underline'}>
                        Textbooks
                    </Link>
                </li>
                <li>
                    <Link to="/accessories" className={'animated-underline'}>
                        Accessories
                    </Link>
                </li>
            </ul>
            {/* Cart Icon */}
            <div className="ml-8 relative">
                <Link to="/cart">
                    <img src={cart_icon} alt="" />
                </Link>
            </div>
        </nav>
    );
}

// --- Layout Component ---
// This component includes the shared Header and an <Outlet>
// The <Outlet> renders the active route component (e.g., LandingPage)
function Layout() {
    return (
        <div>
            <Navigator />
            <main>
                {/* The component for the matched route will be rendered here */}
                <Outlet />
            </main>
        </div>
    );
}

// --- Router Definition ---
// This is the new, object-based way to define routes.
const router = createBrowserRouter([
    {
        // The parent route uses the Layout component
        path: '/',
        element: <Layout />,
        // All other pages are nested as children
        children: [
            {
                index: true, // This is the default page at "/"
                element: <LandingpageComponent />,
            },
            {
                path: 'supplies',
                element: <SuppliesPage />,
            },
            {
                path: 'uniforms',
                element: <UniformsPage />,
            },
            {
                path: 'accessories',
                element: <AccessoriesPage />,
            },
            {
                path: 'textbooks',
                element: <TextbooksPage />,
            },
            {
                path: 'cart',
                element: <CartPage />,
            },
        ],
    },
    {
        // The 404 route is a sibling, not a child of Layout.
        // This ensures it renders on its own, without the Header.
        path: '*',
        element: <NotFoundPage />,
    },
    {
        path: 'admin',
        element: <Admin />,
    },
]);

// --- Main App Component ---
// The App component is now simpler. It just provides the router.
export default function App() {
    return <RouterProvider router={router} />;
}
